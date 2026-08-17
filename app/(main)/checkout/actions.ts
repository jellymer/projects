"use server";

import { auth, firestore } from "@/firebase/server";
import { FieldValue } from "firebase-admin/firestore";
import { ShippingDetails, TransactionItem } from "@/types/transaction";
import { PaymentMethod } from "@/types/paymentMethod";
import { UserInfo } from "@/types/userInfo";

interface CheckoutPayload {
  shippingDetails: ShippingDetails;
  paymentMethod: PaymentMethod;
}

// --- PAYMONGO SESSION HELPER --- STILL IN TEST MODE ---//
async function createPayMongoSession(orderId: string, amount: number, customerEmail: string) {
  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  if (!secretKey) {
    throw new Error("PayMongo secret key is missing in environment variables.");
  }

  const authHeader = Buffer.from(`${secretKey}:`).toString("base64");
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const response = await fetch("https://api.paymongo.com/v2/checkout_sessions", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      data: {
        attributes: {
          line_items: [
            {
              name: `Order #${orderId.slice(0, 8)}`,
              amount: Math.round(amount * 100),
              currency: "PHP",
              quantity: 1,
            },
          ],
          payment_method_types: ["gcash", "paymaya", "qrph", "card"],
          success_url: `${baseUrl}/checkout/success?orderId=${orderId}`,
          cancel_url: `${baseUrl}/checkout/cancel`,
          reference_number: orderId,
          billing: {
            email: customerEmail,
          },
        },
      },
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.detail || "Failed to initialize PayMongo checkout session");
  }

  return result.data.attributes.checkout_url;
}

export async function getUserInfo(
  authToken: string
): Promise<{ success: boolean; data?: UserInfo; error?: boolean }> {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) return { success: false, error: true };

    const docSnap = await firestore
      .collection("userInfo")
      .doc(verifiedToken.uid)
      .get();

    if (!docSnap.exists) {
      return { success: true, data: undefined };
    }

    const rawData = docSnap.data();

    const serializedData: UserInfo = {
      ...(rawData as UserInfo),
      createdAt: rawData?.createdAt?.toDate ? rawData.createdAt.toDate().toISOString() : rawData?.createdAt || "",
      updatedAt: rawData?.updatedAt?.toDate ? rawData.updatedAt.toDate().toISOString() : rawData?.updatedAt || "",
    };

    return { success: true, data: serializedData };
  } catch (error) {
    console.error("Error fetching user info:", error);
    return { success: false, error: true };
  }
}

export async function validateCartStock(authToken: string) {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) return { error: true, message: "Unauthorized token" };

    const cartRef = firestore.collection("shopcart").doc(verifiedToken.uid);
    const cartSnap = await cartRef.get();

    if (!cartSnap.exists) return { success: true, stockIssues: [] };

    const cartData = cartSnap.data() as Record<string, number>;
    const productIds = Object.keys(cartData);

    if (productIds.length === 0) return { success: true, stockIssues: [] };

    const productsSnap = await firestore
      .collection("products")
      .where("__name__", "in", productIds)
      .get();

    const stockIssues: { productName: string; requested: number; available: number }[] = [];

    for (const doc of productsSnap.docs) {
      const pData = doc.data();
      const qtyRequested = cartData[doc.id] || 0;
      const currentStock = typeof pData?.stockQty === "number" ? pData.stockQty : Infinity;

      if (qtyRequested > currentStock) {
        stockIssues.push({
          productName: pData.productName || "Unnamed Product",
          requested: qtyRequested,
          available: currentStock,
        });
      }
    }

    return { success: true, stockIssues };
  } catch (error: any) {
    console.error("Stock validation error:", error);
    return { error: true, message: "Failed to validate stock" };
  }
}

export async function processCheckout(
  authToken: string,
  payload: CheckoutPayload
) {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) {
      return { error: true, message: "Unauthorized token. Please log in again." };
    }

    const uid = verifiedToken.uid;
    const cartRef = firestore.collection("shopcart").doc(uid);

    const result = await firestore.runTransaction(async (transaction) => {
      const oldPendingOrdersSnap = await transaction.get(
        firestore.collection("orders")
          .where("userId", "==", uid)
          .where("status", "==", "Awaiting Payment")
      );

      const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      for (const oldDoc of oldPendingOrdersSnap.docs) {
        const oldData = oldDoc.data();
        
        for (const oldItem of oldData.items || []) {
          if (oldItem.productId && oldItem.quantity) {
            const productRef = firestore.collection("products").doc(oldItem.productId);
            transaction.update(productRef, {
              stockQty: FieldValue.increment(oldItem.quantity),
            });
          }
        }

        transaction.update(oldDoc.ref, {
          status: "Cancelled",
          paymentStatus: "Failed",
          expireAt: expirationDate,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      const cartSnap = await transaction.get(cartRef);
      if (!cartSnap.exists) {
        return { error: true, message: "Your cart is empty." };
      }

      const cartData = cartSnap.data() as Record<string, number>;
      const productIds = Object.keys(cartData);

      if (productIds.length === 0) {
        return { error: true, message: "Your cart is empty." };
      }

      const productRefs = productIds.map((id) => firestore.collection("products").doc(id));
      const productSnaps = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

      let subtotal = 0;
      const orderItems: TransactionItem[] = [];
      const stockUpdates: { ref: FirebaseFirestore.DocumentReference; newStock: number }[] = [];

      for (let i = 0; i < productSnaps.length; i++) {
        const doc = productSnaps[i];
        if (!doc.exists) {
          return { error: true, message: "One or more products in your cart no longer exist." };
        }

        const pData = doc.data()!;
        const productId = productIds[i];
        const qtyRequested = cartData[productId] || 0;
        const availableStock = typeof pData?.stockQty === "number" ? pData.stockQty : 0;

        if (qtyRequested > availableStock) {
          return {
            error: true,
            message: availableStock <= 0
              ? `"${pData.productName}" just sold out!`
              : `Insufficient stock for "${pData.productName}". Only ${availableStock} left.`,
          };
        }

        const itemTotal = (pData.price || 0) * qtyRequested;
        subtotal += itemTotal;

        orderItems.push({
          productId,
          productName: pData.productName || "Unnamed Product",
          price: pData.price || 0,
          quantity: qtyRequested,
          image: pData.images?.[0] || "",
          category: pData.productCategory,
        });

        stockUpdates.push({
          ref: doc.ref,
          newStock: availableStock - qtyRequested,
        });
      }

      const shippingFee = subtotal > 0 ? 15.0 : 0;
      const totalAmount = subtotal + shippingFee;

      const newTransactionRef = firestore.collection("orders").doc();
      const newNotificationRef = firestore.collection("notifications").doc();

      const isCOD = payload.paymentMethod === "Cash on Delivery";
      const initialStatus = isCOD ? "Pending" : "Awaiting Payment";

      transaction.set(newTransactionRef, {
        id: newTransactionRef.id,
        userId: uid,
        userEmail: verifiedToken.email || "",
        customerInfo: payload.shippingDetails,
        items: orderItems,
        subtotal,
        shippingFee,
        totalAmount,
        status: initialStatus,
        paymentMethod: payload.paymentMethod,
        paymentStatus: "Unpaid",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      transaction.set(newNotificationRef, {
        id: newNotificationRef.id,
        title: "New Order Received",
        message: `Order #${newTransactionRef.id.slice(0, 8)} was placed by ${payload.shippingDetails.name || verifiedToken.email || "a customer"}.`,
        type: "order",
        orderId: newTransactionRef.id,
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      });

      stockUpdates.forEach((update) => {
        transaction.update(update.ref, { stockQty: update.newStock });
      });

      if (isCOD) {
        transaction.delete(cartRef);
      }

      return { success: true, orderId: newTransactionRef.id, totalAmount };
    });

    if (result.error) {
      return result;
    }

    let redirectUrl: string | undefined = undefined;
    const isCOD = payload.paymentMethod === "Cash on Delivery";
    
    if (!isCOD && result.orderId && result.totalAmount) {
      try {
        redirectUrl = await createPayMongoSession(
          result.orderId,
          result.totalAmount,
          verifiedToken.email || "customer@niqcleaning.com"
        );
      } catch (pmError: any) {
        console.error("PayMongo Session Error:", pmError);
        return { error: true, message: `Failed to initialize online payment: ${pmError.message}` };
      }
    }

    return { success: true, orderId: result.orderId, redirectUrl };
  } catch (error: any) {
    console.error("Checkout Processing Error:", error);
    return { error: true, message: error?.message || "Failed to place order. Please try again." };
  }
}

export async function clearCart(authToken: string) {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) return { error: true };

    const cartRef = firestore.collection("shopcart").doc(verifiedToken.uid);
    await cartRef.delete();

    return { success: true };
  } catch (error) {
    console.error("Error clearing cart:", error);
    return { error: true };
  }
}