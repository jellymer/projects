import {setGlobalOptions} from "firebase-functions";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { sendAdminNotification } from "./utils/notifications";

setGlobalOptions({ 
  maxInstances: 10,
  secrets: ["RESEND_API_KEY"],
});

admin.initializeApp();

export type StockStatus = "Unset" | "Good" | "Low" | "Critical" | "Out-of-Stock";

function deriveStockStatus(
  stockQty: number,
  criticalLevel: number,
  safetyStock: number
): StockStatus {
  if (stockQty <= 0) return "Out-of-Stock";
  if (stockQty <= criticalLevel) return "Critical";
  if (safetyStock > 0 && stockQty <= safetyStock) return "Low";
  return "Good";
}

export const syncStockStatusOnUpdate = onDocumentUpdated(
  "products/{productId}",
  async (event) => {
    const beforeData = event.data?.before.data();
    const afterData = event.data?.after.data();

    if (!afterData) return;

    const stockQty = Number(afterData.stockQty ?? 0);
    const criticalLevel = Number(afterData.criticalLevel ?? 0);
    const safetyStock = Number(afterData.safetyStock ?? 0);
    const currentStockStatus = afterData.stockStatus as StockStatus;
    const currentProductStatus = afterData.productStatus;

    const nextStockStatus = deriveStockStatus(stockQty, criticalLevel, safetyStock);
    let nextProductStatus = currentProductStatus;

    if (nextStockStatus === "Out-of-Stock") {
      nextProductStatus = "Inactive";
    }

    const statusChanged = currentStockStatus !== nextStockStatus;
    const productStatusChanged = currentProductStatus !== nextProductStatus;

    if (!statusChanged && !productStatusChanged) {
      return;
    }

    await event.data?.after.ref.update({
      stockStatus: nextStockStatus,
      productStatus: nextProductStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // --- NOTIFICATION LOGIC(STOCK) ---
    const previousStockStatus = beforeData?.stockStatus as StockStatus;

    const enteredCritical = nextStockStatus === "Critical" && previousStockStatus !== "Critical";
    const enteredOutOfStock = nextStockStatus === "Out-of-Stock" && previousStockStatus !== "Out-of-Stock";

    if (enteredCritical || enteredOutOfStock) {
      const isOut = enteredOutOfStock;
      
      const productName = afterData.name || afterData.productName || afterData.title || "Unknown Product";

      await sendAdminNotification({
        type: isOut ? "OUT_OF_STOCK" : "CRITICAL_STOCK",
        category: "inventory",
        title: isOut ? "Product Out of Stock" : "Critical Stock Level Warning",
        message: `Product "${productName}" has reached ${stockQty} units remaining.`,
        productId: event.params.productId,
        productName: productName,
        stockQty,
      });
    }

    console.log(
      `[StockSync] Product ${event.params.productId} updated: stockQty=${stockQty} -> stockStatus=${nextStockStatus}`
    );
  }
);

// 90 days scheduled clean
export const cleanupOldAuditLogs = onSchedule(
  {
    schedule: "0 0 * * *",
    timeZone: "Asia/Manila",
  },
  async () => {
    const db = admin.firestore();
    const retentionDays = 90;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    const snapshot = await db
      .collection("auditLogs")
      .where("timestamp", "<", admin.firestore.Timestamp.fromDate(cutoffDate))
      .get();

    if (snapshot.empty) {
      console.log("No old audit logs to clean up.");
      return;
    }

    const batchSize = 500;
    const docs = snapshot.docs;

    for (let i = 0; i < docs.length; i += batchSize) {
      const batch = db.batch();
      const chunk = docs.slice(i, i + batchSize);

      chunk.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();
    }

    console.log(`Successfully cleaned up ${docs.length} old audit logs.`);
  }
);

export const handleNewOrderCreated = onDocumentCreated(
  "orders/{orderId}",
  async (event) => {
    const snap = event.data;
    if (!snap) return;

    const orderData = snap.data();

    await sendAdminNotification({
      type: "order",
      category: "order",
      title: "New Order Received",
      message: `Order #${event.params.orderId.slice(0, 8)} was placed by ${orderData.customerInfo?.name || orderData.userEmail || "a customer"}.`,
      orderId: event.params.orderId,
      customerEmail: orderData.userEmail || orderData.customerInfo?.email || "N/A",
      amount: orderData.totalAmount || 0,
    });

    console.log(`[OrderNotification] New order created alert sent for ${event.params.orderId}`);
  }
);

export const handleOrderNotifications = onDocumentUpdated(
  "orders/{orderId}",
  async (event) => {
    const beforeData = event.data?.before.data();
    const afterData = event.data?.after.data();

    if (!afterData || !beforeData) return;

    const previousStatus = beforeData.status;
    const currentStatus = afterData.status;

    const isCancelled = 
      (currentStatus === "cancelled" || currentStatus === "Cancelled") && 
      previousStatus !== currentStatus;

    const isReturnOrRefund = 
      currentStatus === "refund_requested" || 
      currentStatus === "Return Requested" || 
      currentStatus === "returned" ||
      (afterData.returnRequested === true && beforeData.returnRequested !== true);

    const isCancellationRequested = 
      (afterData.cancellationRequested === true && beforeData.cancellationRequested !== true) && 
      !isCancelled;

    let alertType = "";
    let title = "";
    let message = "";

    if (isCancelled) {
      alertType = "ORDER_CANCELLED";
      title = "Order Cancelled";
      message = `Order #${event.params.orderId.slice(0, 8)} has been cancelled.`;
    } else if (isCancellationRequested) {
      alertType = "CANCELLATION_REQUESTED";
      title = "Cancellation Requested";
      message = `Customer requested cancellation for Order #${event.params.orderId.slice(0, 8)}.`;
    } else if (isReturnOrRefund) {
      alertType = "REFUND_REQUESTED";
      title = "Return/Refund Requested";
      message = `Order #${event.params.orderId.slice(0, 8)} has a return or refund request.`;
    } else {
      return; // Exit if none match
    }

    await sendAdminNotification({
      type: alertType,
      category: "order",
      title: title,
      message: message,
      orderId: event.params.orderId,
      customerEmail: afterData.userEmail || "N/A",
      amount: afterData.totalAmount || 0,
    });

    console.log(
      `[OrderNotification] Order ${event.params.orderId} triggered alert: type=${alertType}`
    );
  }
);