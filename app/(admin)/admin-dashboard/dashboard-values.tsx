import { getProductsCriticalCount, getProductsOutOfStockCount } from "@/data/products";
import { firestore } from "@/firebase/server";

export async function DashboardValueCriticalCount(){
    const { countData } = await getProductsCriticalCount();
    return <>{countData}</>;
}

export async function DashboardValueOutofStockCount(){
    const { countData } = await getProductsOutOfStockCount();
    return <>{countData}</>;
}

export async function DashboardValueMonthlySales() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  try {
    const snapshot = await firestore
      .collection("orders")
      .where("createdAt", ">=", startOfMonth)
      .get();

    let totalSalesThisMonth = 0;
    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      if (data.status === "Completed") {
        totalSalesThisMonth += data.totalAmount || 0;
      }
    });

    return <>₱{totalSalesThisMonth.toLocaleString()}</>;
  } catch (error) {
    console.error("Failed to fetch monthly sales:", error);
    return <>₱0</>;
  }
}

export async function DashboardValueMonthlyOrders() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  try {
    const snapshot = await firestore
      .collection("orders")
      .where("createdAt", ">=", startOfMonth)
      .get();

    return <>{snapshot.docs.length}</>;
  } catch (error) {
    console.error("Failed to fetch monthly orders count:", error);
    return <>0</>;
  }
}