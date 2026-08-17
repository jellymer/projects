"use server";

import { firestore } from "@/firebase/server";

export async function getInventoryReportData(page: number = 1, limit: number = 1000) {
  try {
    const snapshot = await firestore.collection("products").get();
    const totalProducts = snapshot.size;

    const paginatedSnapshot = await firestore
      .collection("products")
      .limit(limit)
      .offset((page - 1) * limit)
      .get();
    
    const products = paginatedSnapshot.docs.map((doc) => {
      const data = doc.data();
      const stockQty = typeof data.stockQty === "number" ? data.stockQty : 0;
      const threshold = typeof data.criticalLevel === "number" ? data.criticalLevel : 5;
      
      let stockStatus = "In Stock";
      if (stockQty <= 0) stockStatus = "Out of Stock";
      else if (stockQty <= threshold) stockStatus = "Low Stock";

      return {
        id: doc.id,
        productName: data.productName || "Unnamed Product",
        category: data.productCategory || "Uncategorized",
        price: data.price || 0,
        stockQty,
        stockStatus,
        productStatus: data.status || data.productStatus || "Active",
      };
    });

    return JSON.parse(
      JSON.stringify({
        success: true,
        products,
        totalPages: Math.ceil(totalProducts / limit) || 1,
        currentPage: page,
      })
    );
  } catch (error: any) {
    console.error("Error generating inventory report:", error);
    return { success: false, message: error?.message || "Failed to generate report" };
  }
}

export async function getTransactionHistoryData(page: number = 1, limit: number = 10) {
  try {
    const snapshot = await firestore.collection("orders").get();
    const totalOrders = snapshot.size;

    const paginatedSnapshot = await firestore
      .collection("orders")
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit)
      .get();

    const transactions = paginatedSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return JSON.parse(
      JSON.stringify({
        success: true,
        transactions,
        totalPages: Math.ceil(totalOrders / limit) || 1,
        currentPage: page,
      })
    );
  } catch (error: any) {
    console.error("Error fetching transactions:", error);
    return { success: false, message: error?.message || "Failed to fetch transactions" };
  }
}

export async function getCancelledOrdersData(page: number = 1, limit: number = 10) {
  try {
    const snapshot = await firestore.collection("orders").get();
    const allOrders = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    
    const cancelledFiltered = allOrders.filter((order: any) => {
      const status = (order.status || "").toLowerCase();
      return status === "cancelled" || status === "canceled";
    });

    const paginatedCancelled = cancelledFiltered.slice((page - 1) * limit, page * limit);

    return JSON.parse(
      JSON.stringify({
        success: true,
        cancelledOrders: paginatedCancelled,
        totalPages: Math.ceil(cancelledFiltered.length / limit) || 1,
        currentPage: page,
      })
    );
  } catch (error: any) {
    console.error("Error fetching cancelled orders:", error);
    return { success: false, message: error?.message || "Failed to fetch cancelled orders" };
  }
}

// Updated to accept optional startDate and endDate parameters
export async function getSalesReportData(dateRange: string, startDate?: string, endDate?: string) {
  try {
    const ordersSnapshot = await firestore.collection("orders").get();
    const orders = ordersSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as any[];

    let validOrders = orders.filter((o) => {
      const status = (o.status || "").toLowerCase();
      if (status === "cancelled" || status === "canceled") return false;

      if (!o.createdAt) return false;
      let d: Date;
      if (typeof o.createdAt.toDate === "function") {
        d = o.createdAt.toDate();
      } else {
        d = new Date(o.createdAt);
      }
      if (isNaN(d.getTime())) return false;

      const orderDateStr = d.toISOString().split("T")[0];

      // Handle custom range filtering
      if (dateRange === "custom" && startDate && endDate) {
        return orderDateStr >= startDate && orderDateStr <= endDate;
      }

      // Standard preset range filtering
      const now = new Date();
      if (dateRange === "week") {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return d >= oneWeekAgo;
      } else if (dateRange === "month") {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      } else if (dateRange === "year") {
        return d.getFullYear() === now.getFullYear();
      }

      return true;
    });

    let totalSales = 0;
    let productSalesMap: { [key: string]: number } = {};
    let dailySalesMap: { [key: string]: { orders: number; quantity: number; revenue: number } } = {};

    validOrders.forEach((order) => {
      const orderTotal = Number(order.totalAmount || order.total || 0);
      totalSales += orderTotal;

      let dateKey = "Unknown";
      if (order.createdAt) {
        let d: Date;
        if (typeof order.createdAt.toDate === "function") {
          d = order.createdAt.toDate();
        } else {
          d = new Date(order.createdAt);
        }
        if (!isNaN(d.getTime())) {
          dateKey = d.toISOString().split("T")[0];
        }
      }

      if (!dailySalesMap[dateKey]) {
        dailySalesMap[dateKey] = { orders: 0, quantity: 0, revenue: 0 };
      }
      dailySalesMap[dateKey].orders += 1;
      dailySalesMap[dateKey].revenue += orderTotal;

      const items = order.items || [];
      items.forEach((item: any) => {
        const qty = Number(item.quantity || 0);
        dailySalesMap[dateKey].quantity += qty;
        productSalesMap[item.productName || item.productId] = (productSalesMap[item.productName || item.productId] || 0) + qty;
      });
    });

    const topProductEntry = Object.entries(productSalesMap).sort((a, b) => b[1] - a[1])[0] || ["N/A", 0];
    const dailyBreakdown = Object.entries(dailySalesMap).map(([date, metrics]) => ({
      date,
      ...metrics,
    })).sort((a, b) => b.date.localeCompare(a.date));

    return JSON.parse(
      JSON.stringify({
        success: true,
        data: {
          totalSales,
          totalOrdersCount: validOrders.length,
          averageOrderValue: validOrders.length > 0 ? Math.round(totalSales / validOrders.length) : 0,
          topProduct: topProductEntry[0],
          topProductUnits: topProductEntry[1],
          dailyBreakdown,
        },
      })
    );
  } catch (error: any) {
    console.error("Error generating sales report:", error);
    return { success: false, message: error?.message || "Failed to generate sales report" };
  }
}

export async function getCustomerAnalyticsData() {
  try {
    const snapshot = await firestore.collection("orders").get();
    const orders = snapshot.docs.map((doc) => doc.data());
    
    const uniqueCustomers = new Set(orders.map((o: any) => o.customerEmail || o.userId));

    // Fetch live interaction logs
    const logsSnap = await firestore
      .collection("analytics_logs")
      .orderBy("timestamp", "desc")
      .limit(20)
      .get();

    const recentInteractions = logsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return JSON.parse(
      JSON.stringify({
        success: true,
        data: {
          totalCustomers: uniqueCustomers.size,
          totalOrdersProcessed: orders.length,
          recentInteractions,
        },
      })
    );
  } catch (error: any) {
    console.error("Error fetching customer analytics:", error);
    return { success: false, message: error?.message || "Failed to fetch analytics" };
  }
}