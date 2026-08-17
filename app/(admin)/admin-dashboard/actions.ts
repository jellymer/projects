"use server"

import { getProductsCriticalCount, getProductsOutOfStockCount } from "@/data/products";
import { firestore } from "@/firebase/server";

export const fetchStockAlertCounts = async () => {
  try {
    const { countData: criticalCount } = await getProductsCriticalCount();
    const { countData: outOfStockCount } = await getProductsOutOfStockCount();

    return {
      success: true,
      criticalCount,
      outOfStockCount,
    };
  } catch (error) {
    console.error("Failed to fetch stock alert counts:", error);
    return {
      success: false,
      criticalCount: 0,
      outOfStockCount: 0,
    };
  }
};

export async function getRecentMonthlyOrders() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const snapshot = await firestore
    .collection("orders")
    .where("createdAt", ">=", startOfMonth)
    .orderBy("createdAt", "desc")
    .limit(5)
    .get();

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));
}

export async function getUnreadNotificationsCount() {
  try {
    const snapshot = await firestore
      .collection("notifications")
      .where("isRead", "==", false)
      .get();

    return { success: true, count: snapshot.size };
  } catch (error: any) {
    console.error("Error fetching unread count:", error);
    return { success: false, count: 0 };
  }
}