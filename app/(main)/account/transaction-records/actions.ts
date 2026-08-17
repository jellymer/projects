"use server";

import { auth, firestore } from "@/firebase/server";
import { FieldValue } from "firebase-admin/firestore";
import { Transaction } from "@/types/transaction";

export async function getUserTransactions(
  authToken: string
): Promise<{ success: boolean; transactions?: Transaction[]; error?: boolean; message?: string }> {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) {
      return { success: false, error: true, message: "Unauthorized token" };
    }

    const uid = verifiedToken.uid;

    const snapshot = await firestore
      .collection("orders")
      .where("userId", "==", uid)
      .orderBy("createdAt", "desc")
      .get();

    const transactions: Transaction[] = snapshot.docs.map((doc) => {
      const data = doc.data();

      let createdAtStr = "";
      if (data.createdAt && typeof data.createdAt.toDate === "function") {
        createdAtStr = data.createdAt.toDate().toISOString();
      } else if (typeof data.createdAt === "string") {
        createdAtStr = data.createdAt;
      }

      let updatedAtStr = "";
      if (data.updatedAt && typeof data.updatedAt.toDate === "function") {
        updatedAtStr = data.updatedAt.toDate().toISOString();
      } else if (typeof data.updatedAt === "string") {
        updatedAtStr = data.updatedAt;
      }

      return {
        id: doc.id,
        userId: data.userId || uid,
        userEmail: data.userEmail || "",
        customerInfo: data.customerInfo || {},
        items: data.items || [],
        subtotal: data.subtotal || 0,
        shippingFee: data.shippingFee || 0,
        totalAmount: data.totalAmount || 0,
        status: data.status || "Pending",
        paymentMethod: data.paymentMethod || "Cash on Delivery",
        paymentStatus: data.paymentStatus || "Unpaid",
        cancellationRequested: data.cancellationRequested || false,
        returnRequested: data.returnRequested || false,
        returnReason: data.returnReason || "",
        returnImageUrl: data.returnImageUrl || "",
        createdAt: createdAtStr,
        updatedAt: updatedAtStr,
      };
    });

    return { success: true, transactions };
  } catch (error: any) {
    console.error("Error fetching user transactions:", error);
    return { success: false, error: true, message: error?.message || "Failed to load transaction records" };
  }
}

export async function requestOrderCancellation(
  authToken: string,
  orderId: string
): Promise<{ success: boolean; error?: boolean; message?: string }> {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) {
      return { success: false, error: true, message: "Unauthorized token" };
    }

    const uid = verifiedToken.uid;
    const orderRef = firestore.collection("orders").doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return { success: false, error: true, message: "Order not found" };
    }

    const data = orderDoc.data();

    if (data?.userId !== uid) {
      return { success: false, error: true, message: "Unauthorized action" };
    }

    if (data?.status !== "Pending" && data?.status !== "Processing" && data?.status !== "Awaiting Payment") {
      return { 
        success: false, 
        error: true, 
        message: "Order can no longer be requested for cancellation as it is already being fulfilled." 
      };
    }

    const batch = firestore.batch();

    batch.update(orderRef, {
      cancellationRequested: true,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const newNotifRef = firestore.collection("notifications").doc();
    batch.set(newNotifRef, {
      id: newNotifRef.id,
      title: "Cancellation Request",
      message: `Customer requested cancellation for Order #${orderId.slice(0, 8)}`,
      type: "cancellation_request",
      orderId: orderId,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();

    return { success: true };
  } catch (error: any) {
    console.error("Error requesting order cancellation:", error);
    return { success: false, error: true, message: error?.message || "Failed to submit cancellation request" };
  }
}

export async function requestOrderReturn(
  authToken: string,
  orderId: string,
  reason: string,
  imageUrl: string
): Promise<{ success: boolean; error?: boolean; message?: string }> {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) {
      return { success: false, error: true, message: "Unauthorized token" };
    }

    const uid = verifiedToken.uid;
    const orderRef = firestore.collection("orders").doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return { success: false, error: true, message: "Order not found" };
    }

    const data = orderDoc.data();

    if (data?.userId !== uid) {
      return { success: false, error: true, message: "Unauthorized action" };
    }

    if (data?.status !== "Delivered") {
      return { 
        success: false, 
        error: true, 
        message: "Returns can only be requested for delivered orders." 
      };
    }

    const batch = firestore.batch();

    batch.update(orderRef, {
      returnRequested: true,
      returnReason: reason,
      returnImageUrl: imageUrl,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const newNotifRef = firestore.collection("notifications").doc();
    batch.set(newNotifRef, {
      id: newNotifRef.id,
      title: "Return / Refund Request",
      message: `Customer requested a return/refund for Order #${orderId.slice(0, 8)}`,
      type: "return_request",
      orderId: orderId,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();

    return { success: true };
  } catch (error: any) {
    console.error("Error request order return:", error);
    return { success: false, error: true, message: error?.message || "Failed to submit return request" };
  }
}