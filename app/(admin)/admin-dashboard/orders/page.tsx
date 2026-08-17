"use client";

import * as React from "react";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { getAllOrders, updateOrderStatus, dismissCancellationRequest } from "./actions";
import { Transaction, TransactionItem } from "@/types/transaction";
import { OrderStatus } from "@/types/orderStatus";
import { toast } from "sonner";
import { Package, Clock, CheckCircle2, CheckCheck, XCircle, RotateCcw, Loader2, Search, Eye, X, MapPin, CreditCard, Tag, ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";

type StatusTab = "All" | OrderStatus | "Cancellation Requests";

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

const STATUS_OPTIONS: OrderStatus[] = [
  "Pending",
  "Processing",
  "Awaiting Payment",
  "Delivered",
  "Completed",
  "Returned",
  "Cancelled",
];

export default function AdminOrdersPage() {
  const auth = useAuth();
  const router = useRouter();

  const [orders, setOrders] = React.useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const [isAuthSettled, setIsAuthSettled] = React.useState(false);

  // Filters & Search
  const [activeTab, setActiveTab] = React.useState<StatusTab>("All");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Modal Details
  const [selectedOrder, setSelectedOrder] = React.useState<Transaction | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsAuthSettled(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const loadAdminOrders = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const user = auth?.currentUser;
      if (!user) {
        if (isAuthSettled) {
          router.push("/login");
        }
        return;
      }

      const token = await user.getIdToken(true);
      const res = await getAllOrders(token);

      if (res.error) {
        console.warn("Order fetch warning:", res.message);
      } else if (res.orders) {
        setOrders(res.orders);
      }
    } catch (err) {
      toast.error("Failed to load admin orders");
    } finally {
      setIsLoading(false);
    }
  }, [auth?.currentUser, isAuthSettled, router]);

  React.useEffect(() => {
    if (isAuthSettled) {
      loadAdminOrders();
    }
  }, [isAuthSettled, loadAdminOrders]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const user = auth?.currentUser;
      if (!user) return;

      const token = await user.getIdToken();
      const res = await updateOrderStatus(token, orderId, newStatus);

      if (res.error) {
        toast.error(res.message);
      } else {
        toast.success(`Order status updated to ${newStatus}`);
        setOrders((prev: Transaction[]) =>
          prev.map((ord) => 
            ord.id === orderId 
              ? { 
                  ...ord, 
                  status: newStatus, 
                  cancellationRequested: false,
                  paymentStatus: (newStatus === "Delivered" && ord.paymentMethod === "Cash on Delivery") ? "Paid" : ord.paymentStatus 
                } 
              : ord
          )
        );
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev: Transaction | null) => 
            prev ? { 
              ...prev, 
              status: newStatus, 
              cancellationRequested: false,
              paymentStatus: (newStatus === "Delivered" && prev.paymentMethod === "Cash on Delivery") ? "Paid" : prev.paymentStatus 
            } : null
          );
        }
      }
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDismissRequest = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      const user = auth?.currentUser;
      if (!user) return;

      const token = await user.getIdToken();
      const res = await dismissCancellationRequest(token, orderId);

      if (res.error) {
        toast.error(res.message);
      } else {
        toast.success("Cancellation request dismissed");
        setOrders((prev: Transaction[]) =>
          prev.map((ord) => (ord.id === orderId ? { ...ord, cancellationRequested: false } : ord))
        );
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev: Transaction | null) => (prev ? { ...prev, cancellationRequested: false } : null));
        }
      }
    } catch (err) {
      toast.error("Failed to dismiss request");
    } finally {
      setUpdatingId(null);
    }
  };

  // Filtered List
  const filteredOrders = React.useMemo(() => {
    return orders.filter((ord) => {
      let matchesTab = true;
      if (activeTab === "Cancellation Requests") {
        matchesTab = !!ord.cancellationRequested;
      } else if (activeTab !== "All") {
        matchesTab = ord.status === activeTab;
      }

      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        ord.id.toLowerCase().includes(query) ||
        ord.customerInfo.name?.toLowerCase().includes(query) ||
        ord.userEmail?.toLowerCase().includes(query);

      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, searchQuery]);

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const cancellationRequestCount = orders.filter((o) => o.cancellationRequested).length;

  if (isLoading || !isAuthSettled) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Top Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin-dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Admin Dashboard</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Order Management
          </h1>
          <p className="text-xs text-slate-500">
            Review, track, and update fulfillment statuses for customer orders.
          </p>
        </div>

        {/* Sales KPI Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex items-center gap-4">
          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Total Valid Revenue
            </p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
              ₱{totalRevenue.toLocaleString()}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-100 dark:bg-slate-800" />
          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Total Orders
            </p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
              {orders.length}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar & Search Input */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
        {/* Status Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("All")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "All"
                ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400"
            }`}
          >
            <span>All</span>
            <span className="rounded-full bg-white/20 dark:bg-black/20 px-1.5 py-0.2 text-[10px]">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("Cancellation Requests")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "Cancellation Requests"
                ? "bg-amber-600 text-white"
                : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900"
            }`}
          >
            <AlertCircle className="h-3 w-3" />
            <span>Cancel Requests</span>
            <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
              {cancellationRequestCount}
            </span>
          </button>

          {(STATUS_OPTIONS as OrderStatus[]).map((tab) => {
            const count = orders.filter((o) => o.status === tab).length;

            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                <span>{tab}</span>
                <span className="rounded-full bg-white/20 dark:bg-black/20 px-1.5 py-0.2 text-[10px]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search order ID, name, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
          />
        </div>
      </div>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <Package className="h-10 w-10 text-slate-400" />
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-50">
            No orders match criteria
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Try resetting search query or tab filters.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Total & Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredOrders.map((ord) => {
                  const status = statusConfig[ord.status] || statusConfig.Pending;
                  const StatusIcon = status.icon;
                  const formattedDate = ord.createdAt
                    ? new Date(ord.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "";

                  const isTerminalStatus = ord.status === "Completed" || ord.status === "Returned" || ord.status === "Cancelled";
                  const paymentStatus = ord.paymentStatus || "Unpaid";

                  return (
                    <tr
                      key={ord.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900 dark:text-slate-50">
                            #{ord.id.slice(0, 8)}
                          </span>
                          {ord.cancellationRequested && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              <AlertCircle className="h-3 w-3" />
                              Cancel Requested
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">{formattedDate}</p>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-slate-50">
                          {ord.customerInfo.name || "N/A"}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-35">
                          {ord.userEmail}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {ord.items.reduce((a, b) => a + b.quantity, 0)} item(s)
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-900 dark:text-slate-50">
                          ₱{ord.totalAmount.toLocaleString()}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400">{ord.paymentMethod}</span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                            paymentStatus === "Paid" 
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" 
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          }`}>
                            {paymentStatus}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${status.bg} ${status.text}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          <span>{status.label}</span>
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {ord.cancellationRequested && ord.status !== "Cancelled" ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(ord.id, "Cancelled")}
                                className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-500 transition-colors"
                              >
                                Approve Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDismissRequest(ord.id)}
                                className="rounded-md bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                              >
                                Dismiss
                              </button>
                            </>
                          ) : (
                            <select
                              value={ord.status}
                              disabled={updatingId === ord.id || isTerminalStatus}
                              onChange={(e) =>
                                handleStatusChange(ord.id, e.target.value as OrderStatus)
                              }
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADMIN ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 dark:bg-slate-950 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-slate-900 dark:text-slate-50" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Manage Order #{selectedOrder.id.slice(0, 8)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {selectedOrder.cancellationRequested && selectedOrder.status !== "Cancelled" && (
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">Customer Requested Cancellation</p>
                      <p className="text-[11px] text-amber-700 dark:text-amber-400">The customer wants to cancel this order. Review and approve or dismiss.</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedOrder.id, "Cancelled")}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                    >
                      Approve Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDismissRequest(selectedOrder.id)}
                      className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Dismiss Request
                    </button>
                  </div>
                </div>
              )}

              {selectedOrder.status === "Completed" && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                  <div>
                    <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">Order Completed</p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">This order has been fully completed and fulfilled.</p>
                  </div>
                  <Link
                    href={`/admin-dashboard/orders/${selectedOrder.id}/invoice`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white shadow hover:bg-emerald-500 transition-colors"
                  >
                    <span>View Official Invoice</span>
                  </Link>
                </div>
              )}
              
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">
                    Current Fulfillment Status
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    {selectedOrder.status}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Update Status:</span>
                  <select
                    value={selectedOrder.status}
                    disabled={selectedOrder.status === "Completed" || selectedOrder.status === "Returned" || selectedOrder.status === "Cancelled"}
                    onChange={(e) =>
                      handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-50 mb-3 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-slate-500" />
                  <span>Items ({selectedOrder.items.reduce((a, b) => a + b.quantity, 0)})</span>
                </h3>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
                  {selectedOrder.items.map((item: TransactionItem, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="h-10 w-10 rounded-lg border border-slate-200 object-cover dark:border-slate-800"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-50">
                            {item.productName}
                          </p>
                          <p className="text-slate-500">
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
                    <span>Customer & Shipping</span>
                  </h4>
                  <p className="text-slate-700 dark:text-slate-200 font-medium">
                    {selectedOrder.customerInfo.name} ({selectedOrder.customerInfo.contactNo})
                  </p>
                  <p className="text-slate-500">{selectedOrder.userEmail}</p>
                  <p className="text-slate-500">
                    {selectedOrder.customerInfo.address1}
                    {selectedOrder.customerInfo.address2 ? `, ${selectedOrder.customerInfo.address2}` : ""}
                  </p>
                  <p className="text-slate-500">
                    {selectedOrder.customerInfo.city}, {selectedOrder.customerInfo.postCode}
                  </p>
                  {selectedOrder.customerInfo.notes && (
                    <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-100 dark:border-slate-800">
                      Notes: "{selectedOrder.customerInfo.notes}"
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                    <span>Payment & Breakdown</span>
                  </h4>
                  <div className="space-y-1.5 text-slate-500">
                    <div className="flex justify-between items-center">
                      <span>Method:</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedOrder.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Payment Status:</span>
                      <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                        (selectedOrder.paymentStatus || "Unpaid") === "Paid" 
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" 
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        {selectedOrder.paymentStatus || "Unpaid"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>₱{selectedOrder.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping Fee:</span>
                      <span>₱{selectedOrder.shippingFee.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex justify-between font-bold text-slate-900 dark:text-slate-50 text-xs">
                      <span>Total Amount:</span>
                      <span>₱{selectedOrder.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="border-t border-slate-100 p-4 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}