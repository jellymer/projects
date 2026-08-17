"use server";

import { auth, firestore } from "@/firebase/server";
import { OrderStatus } from "@/types/orderStatus";
import { PaymentStatus } from "@/types/paymentStatus";
import { Transaction } from "@/types/transaction";
import { FieldValue } from "firebase-admin/firestore";
import { sendOrderStatusEmail } from "@/lib/email";

async function verifyAdminToken(authToken: string) {
  const verifiedToken = await auth.verifyIdToken(authToken);
  if (!verifiedToken || !verifiedToken.admin) {
    throw new Error("Unauthorized: Admin access required.");
  }
  return verifiedToken;
}

export async function getAllOrders(
  authToken: string,
  options?: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
  }
): Promise<{ success: boolean; orders?: Transaction[]; totalPages?: number; error?: boolean; message?: string }> {
  try {
    await verifyAdminToken(authToken);

    const page = options?.page || 1;
    const pageSize = options?.pageSize || 10;
    const search = options?.search?.toLowerCase().trim() || "";
    const statusFilter = options?.status || "All";

    const snapshot = await firestore
      .collection("orders")
      .orderBy("createdAt", "desc")
      .get();

    let allOrders: Transaction[] = snapshot.docs.map((doc) => {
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
        userId: data.userId || "",
        userEmail: data.userEmail || "",
        customerInfo: data.customerInfo || {},
        items: data.items || [],
        subtotal: data.subtotal || 0,
        shippingFee: data.shippingFee || 0,
        totalAmount: data.totalAmount || 0,
        status: data.status || "Pending",
        paymentMethod: data.paymentMethod || "Cash on Delivery",
        paymentStatus: (data.paymentStatus as PaymentStatus) || "Unpaid",
        cancellationRequested: data.cancellationRequested || false,
        returnRequested: data.returnRequested || false,
        returnReason: data.returnReason || "",
        returnImageUrl: data.returnImageUrl || "",
        createdAt: createdAtStr,
        updatedAt: updatedAtStr,
      };
    });

    if (statusFilter === "Cancellation Requests") {
      allOrders = allOrders.filter((ord) => ord.cancellationRequested);
    } else if (statusFilter === "Return Requests") {
      allOrders = allOrders.filter((ord) => ord.returnRequested);
    } else if (statusFilter && statusFilter !== "All") {
      allOrders = allOrders.filter((ord) => ord.status === statusFilter);
    }

    if (search) {
      allOrders = allOrders.filter(
        (ord) =>
          ord.id.toLowerCase().includes(search) ||
          ord.customerInfo.name?.toLowerCase().includes(search) ||
          ord.userEmail?.toLowerCase().includes(search)
      );
    }

    const totalCount = allOrders.length;
    const totalPages = Math.ceil(totalCount / pageSize) || 1;
    const paginatedOrders = allOrders.slice((page - 1) * pageSize, page * pageSize);

    return { success: true, orders: paginatedOrders, totalPages };
  } catch (error: any) {
    console.error("Error fetching orders:", error);
    return {
      success: false,
      error: true,
      message: error?.message || "Failed to fetch orders",
    };
  }
}

export async function updateOrderStatus(
  authToken: string,
  orderId: string,
  newStatus: OrderStatus
) {
  try {
    const adminToken = await verifyAdminToken(authToken);
    const adminId = adminToken.uid;
    const adminEmail = adminToken.email || "admin@system.local";

    const orderRef = firestore.collection("orders").doc(orderId);
    
    const result = await firestore.runTransaction(async (transaction) => {
      const orderSnap = await transaction.get(orderRef);

      if (!orderSnap.exists) {
        throw new Error("Order document not found.");
      }

      const orderData = orderSnap.data();
      const previousStatus = orderData?.status;
      const paymentMethod = orderData?.paymentMethod;

      if ((previousStatus === "Completed" || previousStatus === "Returned") && newStatus === "Cancelled") {
        throw new Error("Completed or Returned orders cannot be cancelled.");
      }

      const isBeingCancelled = newStatus === "Cancelled" && previousStatus !== "Cancelled";
      const items = orderData?.items || [];

      // Restore inventory stock if an active/pending order is cancelled by the admin
      if (isBeingCancelled) {
        for (const item of items) {
          if (item.productId && item.quantity) {
            const productRef = firestore.collection("products").doc(item.productId);
            transaction.update(productRef, {
              stockQty: FieldValue.increment(item.quantity),
            });
          }
        }
      }

      let updatePayload: any = {
        status: newStatus,
        cancellationRequested: false,
        updatedAt: FieldValue.serverTimestamp(),
      };

      // Automatically mark COD orders as Paid when delivered
      if (newStatus === "Delivered" && paymentMethod === "Cash on Delivery" && orderData?.paymentStatus !== "Paid") {
        updatePayload.paymentStatus = "Paid";
      }

      // If online order is marked Cancelled by admin, update payment status to Failed
      if (newStatus === "Cancelled" && paymentMethod !== "Cash on Delivery") {
        updatePayload.paymentStatus = "Failed";
      }

      transaction.update(orderRef, updatePayload);

      return { previousStatus, orderData };
    });

    await firestore.collection("auditLogs").add({
      actorId: adminId,
      actorEmail: adminEmail,
      action: "order.status_updated",
      targetType: "order",
      targetId: orderId,
      timestamp: FieldValue.serverTimestamp(),
      changes: {
        field: "status",
        before: result.previousStatus,
        after: newStatus,
      },
    });

    if (result.orderData?.userEmail) {
      sendOrderStatusEmail({
        toEmail: result.orderData.userEmail,
        customerName: result.orderData.customerInfo?.name || "Customer",
        orderId: orderId,
        newStatus: newStatus,
        totalAmount: result.orderData.totalAmount || 0,
      }).catch((emailErr) => {
        console.warn("Background email notification failed:", emailErr);
      });
    }

    return { 
      success: true, 
      message: newStatus === "Cancelled" 
        ? "Order cancelled & inventory stock restored successfully!" 
        : newStatus === "Returned"
        ? "Order marked as returned (recorded as loss, stock not restored)."
        : `Order updated to ${newStatus} & email notification sent!` 
    };
  } catch (error: any) {
    console.error("Error updating order status:", error);
    return { error: true, message: error?.message || "Failed to update status" };
  }
}

export async function dismissCancellationRequest(authToken: string, orderId: string) {
  try {
    await verifyAdminToken(authToken);
    const orderRef = firestore.collection("orders").doc(orderId);
    await orderRef.update({
      cancellationRequested: false,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { success: true, message: "Cancellation request dismissed." };
  } catch (error: any) {
    return { error: true, message: error?.message || "Failed to dismiss request" };
  }
}