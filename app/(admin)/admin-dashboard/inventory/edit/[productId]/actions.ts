"use server";

import { auth, firestore } from "@/firebase/server";
import { StockStatus } from "@/types/stockStatus";
import { FieldValue } from "firebase-admin/firestore";

/**
 * Ensures the requesting user has admin privileges
 */
async function verifyAdminToken(authToken: string) {
  const verifiedToken = await auth.verifyIdToken(authToken);
  if (!verifiedToken || !verifiedToken.admin) {
    throw new Error("Unauthorized: Admin access required.");
  }
  return verifiedToken;
}

/**
 * Updates product stock levels and metadata
 */
export async function updateProductStockStatus(
  data: {
    id: string;
    productName: string;
    stockQty: number;
    estimatedTarget?: number;
    safetyStock?: number;
    criticalLevel?: number;
    leadTime?: number;
    productStatus?: string;
    stockStatus: StockStatus;
  },
  authToken: string
) {
  try {
    const adminToken = await verifyAdminToken(authToken);
    const adminId = adminToken.uid;
    const adminEmail = adminToken.email || "admin@system.local";

    const { id, ...updateFields } = data;
    const productRef = firestore.collection("products").doc(id);
    
    const productSnap = await productRef.get();
    if (!productSnap.exists) {
      throw new Error("Product not found.");
    }

    const previousData = productSnap.data();

    // Perform update
    await productRef.update({
      ...updateFields,
      updatedAt: FieldValue.serverTimestamp(),
    });

    // Record Audit Log
    await firestore.collection("auditLogs").add({
      actorId: adminId,
      actorEmail: adminEmail,
      action: "inventory.updated",
      targetType: "product",
      targetId: id,
      timestamp: FieldValue.serverTimestamp(),
      changes: {
        productName: data.productName,
        before: { stockQty: previousData?.stockQty, stockStatus: previousData?.stockStatus },
        after: { stockQty: data.stockQty, stockStatus: data.stockStatus },
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error updating product stock:", error);
    return { error: true, message: error?.message || "Failed to update stock status" };
  }
}

/**
 * Optional: Dynamically calculates suggested critical levels & safety stock based on past sales
 */
export async function getSuggestedStockThresholds(productId: string, leadTimeDays: number = 3) {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const ordersSnapshot = await firestore
      .collection("orders")
      .where("createdAt", ">=", thirtyDaysAgo.toISOString())
      .where("status", "!=", "Cancelled")
      .get();

    let totalSoldLast30Days = 0;
    let totalSoldLast7Days = 0;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    ordersSnapshot.docs.forEach((doc) => {
      const orderData = doc.data();
      const orderDate = new Date(orderData.createdAt);
      const items = orderData.items || [];

      items.forEach((item: any) => {
        if (item.productId === productId) {
          totalSoldLast30Days += item.quantity || 0;
          if (orderDate >= sevenDaysAgo) {
            totalSoldLast7Days += item.quantity || 0;
          }
        }
      });
    });

    const ads30 = totalSoldLast30Days / 30;
    const ads7 = totalSoldLast7Days / 7;
    const activeADS = ads7 > 0 ? ads7 : ads30;

    const suggestedLeadTime = leadTimeDays || 3;
    const suggestedCriticalLevel = Math.ceil(activeADS * suggestedLeadTime);
    const suggestedSafetyStock = Math.ceil(activeADS * 2);

    return {
      success: true,
      soldLast7Days: totalSoldLast7Days,
      soldLast30Days: totalSoldLast30Days,
      suggestedCriticalLevel,
      suggestedSafetyStock,
    };
  } catch (error) {
    console.error("Error calculating dynamic thresholds:", error);
    return { success: false, error: "Failed to calculate suggestions" };
  }
}