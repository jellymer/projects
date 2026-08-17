"use client";

import * as React from "react";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { getUserTransactions, requestOrderCancellation, requestOrderReturn } from "./actions";
import { Transaction, TransactionItem } from "@/types/transaction";
import { OrderStatus } from "@/types/orderStatus";
import { toast } from "sonner";
import { Package, Clock, CheckCircle2, CheckCheck, XCircle, RotateCcw, Loader2, ArrowLeft, Receipt, Eye, X, MapPin, CreditCard, Calendar, Tag, Ban, AlertCircle, Info } from "lucide-react";
import Link from "next/link";

type TabFilter = "All" | "Active" | "Completed" | "Cancelled";

const statusConfig: Record<
  OrderStatus,
  { label: string; bg: string; text: string; icon: React.ElementType }
> = {
  Pending: {
    label: "Pending",
    bg: "bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900",
    text: "text-amber-700 dark:text-amber-300",
    icon: Clock,
  },

  "Awaiting Payment": {
    label: "Awaiting Payment",
    bg: "bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-900",
    text: "text-purple-700 dark:text-purple-300",
    icon: Clock,
  },
  Processing: {
    label: "Processing",
    bg: "bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-900",
    text: "text-blue-700 dark:text-blue-300",
    icon: Package,
  },
  Delivered: {
    label: "Delivered",
    bg: "bg-green-50 dark:bg-green-950/50 border-green-200 dark:border-green-900",
    text: "text-green-700 dark:text-green-300",
    icon: CheckCircle2,
  },
  Completed: {
    label: "Completed",
    bg: "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900",
    text: "text-emerald-700 dark:text-emerald-300",
    icon: CheckCheck,
  },
  Returned: {
    label: "Returned",
    bg: "bg-orange-50 dark:bg-orange-950/50 border-orange-200 dark:border-orange-900",
    text: "text-orange-700 dark:text-orange-300",
    icon: RotateCcw,
  },
  Cancelled: {
    label: "Cancelled",
    bg: "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900",
    text: "text-rose-700 dark:text-rose-300",
    icon: XCircle,
  },
};

export default function TransactionRecordsPage() {
  const auth = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [requestingId, setRequestingId] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<TabFilter>("All");
  const [selectedTx, setSelectedTx] = React.useState<any | null>(null);
  const [isReturnModalOpen, setIsReturnModalOpen] = React.useState(false);
  const [targetReturnTxId, setTargetReturnTxId] = React.useState<string | null>(null);
  const [returnReason, setReturnReason] = React.useState("");
  const [returnImageFile, setReturnImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);

  const loadTransactions = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const user = auth?.currentUser;
      if (!user) {
        router.push("/login");
        return;
      }

      const token = await user.getIdToken(true);
      const res = await getUserTransactions(token);

      if (res.error) {
        toast.error("Failed to load records", { description: res.message });
      } else if (res.transactions) {
        setTransactions(res.transactions);
      }
    } catch (error) {
      toast.error("An error occurred while fetching your records");
    } finally {
      setIsLoading(false);
    }
  }, [auth?.currentUser, router]);

  React.useEffect(() => {
    if (auth?.currentUser !== undefined) {
      loadTransactions();
    }
  }, [auth?.currentUser, loadTransactions]);

  const handleRequestCancellation = async (orderId: string) => {
    if (!window.confirm("Are you sure you want to request a cancellation for this order? The admin will review your request.")) return;

    setRequestingId(orderId);
    try {
      const user = auth?.currentUser;
      if (!user) return;

      const token = await user.getIdToken();
      const res = await requestOrderCancellation(token, orderId);

      if (res.error) {
        toast.error("Failed to submit request", { description: res.message });
      } else {
        toast.success("Cancellation request sent to admin");
        setTransactions((prev: Transaction[]) =>
          prev.map((tx) => (tx.id === orderId ? { ...tx, cancellationRequested: true } : tx))
        );
        if (selectedTx && selectedTx.id === orderId) {
          setSelectedTx((prev: Transaction | null) => (prev ? { ...prev, cancellationRequested: true } : null));
        }
      }
    } catch (err) {
      toast.error("An error occurred while submitting the request");
    } finally {
      setRequestingId(null);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReturnImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRequestReturnSubmit = async () => {
    if (!targetReturnTxId || !returnReason.trim()) {
      toast.error("Please provide a reason for the return/refund.");
      return;
    }
    if (!returnImageFile) {
      toast.error("Please upload an image of the transaction ID or receipt.");
      return;
    }

    setRequestingId(targetReturnTxId);
    try {
      const user = auth?.currentUser;
      if (!user) return;

      const reader = new FileReader();
      reader.readAsDataURL(returnImageFile);
      reader.onload = async () => {
        const base64Image = reader.result as string;

        const token = await user.getIdToken();
        const res = await requestOrderReturn(token, targetReturnTxId, returnReason, base64Image);

        if (res.error) {
          toast.error("Failed to submit request", { description: res.message });
        } else {
          toast.success("Return/Refund request submitted successfully!");
          setTransactions((prev: Transaction[]) =>
            prev.map((tx) => (tx.id === targetReturnTxId ? { ...tx, returnRequested: true, returnReason, returnImageUrl: base64Image } : tx))
          );
          if (selectedTx && selectedTx.id === targetReturnTxId) {
            setSelectedTx((prev: any) => (prev ? { ...prev, returnRequested: true, returnReason, returnImageUrl: base64Image } : null));
          }
          setIsReturnModalOpen(false);
          setReturnReason("");
          setReturnImageFile(null);
          setImagePreview(null);
          setTargetReturnTxId(null);
        }
        setRequestingId(null);
      };
    } catch (err) {
      toast.error("An error occurred while submitting the return request");
      setRequestingId(null);
    }
  };

  const filteredTransactions = React.useMemo(() => {
    return transactions.filter((tx) => {
      if (activeTab === "Active") {
        return tx.status === "Pending" || tx.status === "Processing" || tx.status === "Delivered" || tx.status === "Awaiting Payment";
      }
      if (activeTab === "Completed") {
        return tx.status === "Completed";
      }
      if (activeTab === "Cancelled") {
        return tx.status === "Cancelled" || tx.status === "Returned";
      }
      return true;
    });
  }, [transactions, activeTab]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link
        href="/catalog"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Catalog</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Transaction Records
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            View your complete transaction history and details.
          </p>
        </div>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
        <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <p>
          <strong>Note:</strong> Return and refund requests only apply to orders with a <strong>Delivered</strong> status.
        </p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto pb-1">
        {(["All", "Active", "Completed", "Cancelled"] as TabFilter[]).map((tab) => {
          const count = transactions.filter((tx) => {
            if (tab === "Active") return tx.status === "Pending" || tx.status === "Processing" || tx.status === "Delivered" || tx.status === "Awaiting Payment";
            if (tab === "Completed") return tx.status === "Completed";
            if (tab === "Cancelled") return tx.status === "Cancelled" || tx.status === "Returned";
            return true;
          }).length;

          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab
                  ? "border-slate-900 text-slate-900 bg-slate-50 dark:border-slate-50 dark:text-slate-50 dark:bg-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <span>{tab}</span>
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-900">
            <Receipt className="h-10 w-10 text-slate-400" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
            No records found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            There are no {activeTab !== "All" ? activeTab.toLowerCase() : ""} transaction records.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTransactions.map((tx) => {
            const status = statusConfig[tx.status as OrderStatus] || statusConfig.Pending;
            const StatusIcon = status.icon;
            const canRequestCancel = (tx.status === "Pending" || tx.status === "Processing" || tx.status === "Awaiting Payment") && !tx.cancellationRequested;
            const canRequestReturn = tx.status === "Delivered" && !tx.returnRequested;

            const formattedDate = tx.createdAt
              ? new Date(tx.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "N/A";

            return (
              <div
                key={tx.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-slate-300 transition-all dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-50">
                      #{tx.id.slice(0, 8)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.bg} ${status.text}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{status.label}</span>
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      tx.paymentStatus === "Paid"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300"
                    }`}>
                      {tx.paymentStatus}
                    </span>
                    {tx.cancellationRequested && tx.status !== "Cancelled" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                        <AlertCircle className="h-3 w-3" />
                        <span>Cancellation Pending</span>
                      </span>
                    )}
                    {tx.returnRequested && tx.status !== "Returned" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-orange-800 dark:bg-orange-950/40 dark:text-orange-300">
                        <AlertCircle className="h-3 w-3" />
                        <span>Return Pending</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Placed on {formattedDate} • {tx.items.length} item(s) • Method: {tx.paymentMethod}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-400">Total Amount</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      ₱{tx.totalAmount.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {canRequestCancel && (
                      <button
                        type="button"
                        disabled={requestingId === tx.id}
                        onClick={() => handleRequestCancellation(tx.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/50 transition-colors disabled:opacity-50"
                      >
                        {requestingId === tx.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Ban className="h-3.5 w-3.5" />
                        )}
                        <span>Cancel</span>
                      </button>
                    )}

                    {canRequestReturn && (
                      <button
                        type="button"
                        onClick={() => {
                          setTargetReturnTxId(tx.id);
                          setIsReturnModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-700 hover:bg-orange-100 dark:bg-orange-950/50 dark:text-orange-300 dark:hover:bg-orange-900/50 transition-colors"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Return</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedTx(tx)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 dark:bg-slate-950 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-slate-900 dark:text-slate-50" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Transaction #{selectedTx.id.slice(0, 8)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span className="text-slate-500">Date Placed:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedTx.createdAt ? new Date(selectedTx.createdAt).toLocaleString() : "N/A"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {(() => {
                    const status = statusConfig[selectedTx.status as OrderStatus] ?? statusConfig.Pending;
                    const StatusIcon = status.icon;
                    return (
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${status.bg} ${status.text}`}>
                        <StatusIcon className="h-4 w-4" />
                        <span>{status.label}</span>
                      </span>
                    );
                  })()}

                  <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                    selectedTx.paymentStatus === "Paid"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300"
                  }`}>
                    Payment: {selectedTx.paymentStatus}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-50 mb-3 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-slate-500" />
                  <span>Purchased Items ({selectedTx.items.reduce((a: number, b: any) => a + b.quantity, 0)})</span>
                </h3>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
                  {selectedTx.items.map((item: TransactionItem, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="h-12 w-12 rounded-lg border border-slate-200 object-cover dark:border-slate-800"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-50">
                            {item.productName}
                          </p>
                          <p className="text-slate-500 mt-0.5">
                            Qty: {item.quantity} × ₱{item.price.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900 dark:text-slate-50">
                        ₱{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    <span>Shipping Address</span>
                  </h4>
                  <p className="text-slate-700 dark:text-slate-200 font-medium">
                    {selectedTx.customerInfo.name} ({selectedTx.customerInfo.contactNo})
                  </p>
                  <p className="text-slate-500">
                    {selectedTx.customerInfo.address1}
                    {selectedTx.customerInfo.address2 ? `, ${selectedTx.customerInfo.address2}` : ""}
                  </p>
                  <p className="text-slate-500">
                    {selectedTx.customerInfo.city}, {selectedTx.customerInfo.postCode}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                    <span>Payment Summary</span>
                  </h4>
                  <div className="space-y-1.5 text-slate-500">
                    <div className="flex justify-between">
                      <span>Method:</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedTx.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>₱{selectedTx.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping Fee:</span>
                      <span>₱{selectedTx.shippingFee.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex justify-between font-bold text-slate-900 dark:text-slate-50 text-xs">
                      <span>Total Amount:</span>
                      <span>₱{selectedTx.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 p-4 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 dark:bg-slate-950 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">Request Return / Refund</h3>
              <button
                onClick={() => setIsReturnModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Return / Refund
                </label>
                <textarea
                  rows={3}
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Explain why you are returning or requesting a refund..."
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Upload Transaction ID / Receipt Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800 dark:file:bg-slate-50 dark:file:text-slate-900 cursor-pointer"
                />
                {imagePreview && (
                  <div className="mt-3 relative h-32 w-full rounded-lg border border-slate-200 overflow-hidden dark:border-slate-800">
                    <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(false)}
                className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={requestingId !== null}
                onClick={handleRequestReturnSubmit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-orange-500 transition-colors disabled:opacity-50"
              >
                {requestingId !== null && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Submit Request</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}