import { firestore } from "@/firebase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PrintButton from "./print-button";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const docSnap = await firestore.collection("orders").doc(orderId).get();
  if (!docSnap.exists) {
    notFound();
  }

  const data = docSnap.data();
  const customer = data?.customerInfo || {};
  const items = data?.items || [];
  
  const paymentStatus = data?.paymentStatus || (data?.paymentMethod === "Cash on Delivery" ? "Unpaid" : "Unpaid");

  const createdAtDate = data?.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }) : "N/A";

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href="/admin-dashboard/orders"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Orders</span>
        </Link>
        <PrintButton />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-800 dark:bg-slate-950 print:border-none print:shadow-none print:p-0">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-8 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              OFFICIAL INVOICE
            </h1>
            <p className="text-xs font-mono text-slate-500 mt-1">Transaction ID: #{orderId}</p>
          </div>
          <div className="text-left sm:text-right text-xs space-y-1">
            <p className="font-bold text-slate-900 dark:text-slate-50 text-sm">Store Management System</p>
            <p className="text-slate-500">Date: <span className="font-medium text-slate-700 dark:text-slate-300">{createdAtDate}</span></p>
            <p className="text-slate-500">Fulfillment: <span className="font-semibold text-blue-600">{data?.status}</span></p>
            <p className="text-slate-500">
              Payment: <span className={`font-semibold ${paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}`}>{paymentStatus}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 my-8 text-xs sm:text-sm">
          <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/50 p-5 dark:border-slate-800/80 dark:bg-slate-900/40">
            <p className="font-bold text-slate-400 uppercase tracking-wider text-[11px] mb-2">Billed To:</p>
            <p className="font-bold text-slate-900 dark:text-slate-50 text-base">{customer.name || "N/A"}</p>
            <p className="text-slate-600 dark:text-slate-300">{customer.contactNo}</p>
            <p className="text-slate-600 dark:text-slate-300">{data?.userEmail}</p>
          </div>
          <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/50 p-5 dark:border-slate-800/80 dark:bg-slate-900/40">
            <p className="font-bold text-slate-400 uppercase tracking-wider text-[11px] mb-2">Shipping Address:</p>
            <p className="font-medium text-slate-700 dark:text-slate-200">
              {customer.address1}{customer.address2 ? `, ${customer.address2}` : ""}
            </p>
            <p className="text-slate-600 dark:text-slate-300">{customer.city}, {customer.postCode}</p>
            {customer.notes && (
              <p className="text-slate-500 italic pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs">
                Note: "{customer.notes}"
              </p>
            )}
          </div>
        </div>

        <div className="my-8">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-400 dark:border-slate-800 text-xs uppercase tracking-wider">
              <tr>
                <th className="pb-3.5 font-semibold">Item Description</th>
                <th className="pb-3.5 font-semibold text-center">Qty</th>
                <th className="pb-3.5 font-semibold text-right">Unit Price</th>
                <th className="pb-3.5 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
              {items.map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                  <td className="py-4 font-semibold text-slate-900 dark:text-slate-50">{item.productName}</td>
                  <td className="py-4 text-center font-medium">{item.quantity}</td>
                  <td className="py-4 text-right text-slate-600 dark:text-slate-300">₱{item.price.toLocaleString()}</td>
                  <td className="py-4 text-right font-bold text-slate-900 dark:text-slate-50">₱{(item.price * item.quantity).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 pt-6 flex justify-end dark:border-slate-800">
          <div className="w-80 space-y-3 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">₱{(data?.subtotal || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Shipping Fee</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">₱{(data?.shippingFee || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-xs">
              <span>Payment Method:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{data?.paymentMethod || "Cash on Delivery"}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-xs">
              <span>Payment Status:</span>
              <span className={`font-bold ${paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}`}>
                {paymentStatus}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900 dark:text-slate-50 dark:border-slate-800">
              <span>Total Amount</span>
              <span>₱{(data?.totalAmount || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}