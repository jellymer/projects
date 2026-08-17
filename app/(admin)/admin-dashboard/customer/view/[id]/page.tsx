import { notFound } from "next/navigation"
import { firestore } from "@/firebase/server"
import { UserInfo } from "@/types/userInfo"
import { Transaction } from "@/types/transaction"
import CustomerDetailsCard from "@/components/custom/adminDashboardParts/customer-details-card"

export default async function ViewCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const id = resolvedParams?.id

  if (!id || typeof id !== "string" || id.trim() === "") {
    notFound()
  }

  const docSnap = await firestore.collection("userInfo").doc(id).get()

  if (!docSnap.exists) {
    notFound()
  }

  const rawData = docSnap.data()
  const customerData: UserInfo = {
    uid: docSnap.id,
    name: rawData?.name || "",
    email: rawData?.email || "",
    contactNo: rawData?.contactNo || "",
    address1: rawData?.address1 || "",
    address2: rawData?.address2 || "",
    city: rawData?.city || "",
    postCode: rawData?.postCode || "",
    createdAt: rawData?.createdAt?.toDate ? rawData.createdAt.toDate().toISOString() : rawData?.createdAt || "",
    updatedAt: rawData?.updatedAt?.toDate ? rawData.updatedAt.toDate().toISOString() : rawData?.updatedAt || "",
  }

  const ordersSnap = await firestore
    .collection("orders")
    .where("userId", "==", id)
    .orderBy("createdAt", "desc")
    .get()

  const customerOrders: Transaction[] = ordersSnap.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      userId: data.userId || id,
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
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || "",
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || "",
    }
  })

  return (
    <div className="p-6 md:p-8">
      <CustomerDetailsCard customer={customerData} orders={customerOrders} />
    </div>
  )
}