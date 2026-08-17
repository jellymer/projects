"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { 
  getSalesReportData, 
  getInventoryReportData, 
  getCancelledOrdersData, 
  getTransactionHistoryData, 
  getCustomerAnalyticsData 
} from "./actions";
import { toast } from "sonner";

export default function ReportsPage() {
  const [reportType, setReportType] = useState("sales");
  const [dateRange, setDateRange] = useState("month");
  
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  const reportTypes = [
    { id: "sales", name: "Sales Report", icon: "💰" },
    { id: "transactions", name: "Transaction History", icon: "📋" },
    { id: "cancelled", name: "Cancelled Orders", icon: "❌" },
    { id: "inventory", name: "Inventory Status", icon: "📦" },
    { id: "customers", name: "Customer Analytics", icon: "👥" },
  ];

  const dateRanges = [
    { id: "week", name: "This Week" },
    { id: "month", name: "This Month" },
    { id: "year", name: "This Year" },
    { id: "custom", name: "Custom Range" },
  ];

  const fetchReport = async (pageToFetch = 1) => {
    setLoading(true);
    try {
      let res;
      if (reportType === "sales") {
        res = await getSalesReportData(dateRange, startDate, endDate);
        if (res.success) setReportData(res.data);
      } else if (reportType === "inventory") {
        res = await getInventoryReportData(pageToFetch, 10);
        if (res.success) {
          setReportData(res.products);
          setTotalPages(res.totalPages);
          setCurrentPage(res.currentPage);
        }
      } else if (reportType === "cancelled") {
        res = await getCancelledOrdersData(pageToFetch, 10);
        if (res.success) {
          setReportData(res.cancelledOrders);
          setTotalPages(res.totalPages);
          setCurrentPage(res.currentPage);
        }
      } else if (reportType === "transactions") {
        res = await getTransactionHistoryData(pageToFetch, 10);
        if (res.success) {
          setReportData(res.transactions);
          setTotalPages(res.totalPages);
          setCurrentPage(res.currentPage);
        }
      } else if (reportType === "customers") {
        res = await getCustomerAnalyticsData();
        if (res.success) setReportData(res.data);
      }
    } catch (err) {
      toast.error("Failed to fetch report data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchReport(1);
  }, [reportType, dateRange, startDate, endDate]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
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
            Reports & Analytics
          </h1>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
        >
          <Printer className="h-4 w-4" />
          <span>Print Report</span>
        </button>
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Report Type
            </label>
            <select
              className="w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-xs focus:border-slate-900 focus:outline-none dark:border-slate-800"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              {reportTypes.map((type) => (
                <option key={type.id} value={type.id} className="dark:bg-slate-900">
                  {type.icon} {type.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Date Range
            </label>
            <select
              className="w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-xs focus:border-slate-900 focus:outline-none dark:border-slate-800"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              {dateRanges.map((range) => (
                <option key={range.id} value={range.id} className="dark:bg-slate-900">
                  {range.name}
                </option>
              ))}
            </select>
          </div>

          {dateRange === "custom" && (
            <div className="sm:col-span-5 flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-[10px] font-medium text-slate-700 dark:text-slate-300 mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-transparent px-2 py-1.5 text-xs focus:border-slate-900 focus:outline-none dark:border-slate-800"
                />
              </div>
              <div className="flex-1">
                <label className="block text-[10px] font-medium text-slate-700 dark:text-slate-300 mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-transparent px-2 py-1.5 text-xs focus:border-slate-900 focus:outline-none dark:border-slate-800"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setDateRange("month");
                }}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 transition-colors"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            {reportTypes.find((t) => t.id === reportType)?.icon}{" "}
            {reportTypes.find((t) => t.id === reportType)?.name}
          </h2>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : (
            <>
              {reportType === "sales" && reportData && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
                      <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">Total Sales</p>
                      <p className="mt-1 text-lg font-bold text-emerald-900 dark:text-emerald-200">₱{reportData.totalSales?.toLocaleString()}</p>
                    </div>
                    <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/30">
                      <p className="text-xs font-medium text-sky-800 dark:text-sky-300">Total Orders</p>
                      <p className="mt-1 text-lg font-bold text-sky-900 dark:text-sky-200">{reportData.totalOrdersCount}</p>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                      <p className="text-xs font-medium text-amber-800 dark:text-amber-300">Average Order Value</p>
                      <p className="mt-1 text-lg font-bold text-amber-900 dark:text-amber-200">₱{reportData.averageOrderValue?.toLocaleString()}</p>
                    </div>
                    <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
                      <p className="text-xs font-medium text-indigo-800 dark:text-indigo-300">Top Product</p>
                      <p className="mt-1 text-sm font-bold text-indigo-900 dark:text-indigo-200 truncate">{reportData.topProduct}</p>
                      <span className="text-[10px] text-indigo-600">{reportData.topProductUnits} units sold</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-50 mb-3">Daily Sales Breakdown</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-100 text-slate-500 dark:border-slate-800">
                          <tr>
                            <th className="pb-3 font-medium">Date</th>
                            <th className="pb-3 font-medium">Orders</th>
                            <th className="pb-3 font-medium">Products Sold</th>
                            <th className="pb-3 font-medium">Revenue</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {(!reportData.dailyBreakdown || reportData.dailyBreakdown.length === 0) ? (
                            <tr><td colSpan={4} className="py-4 text-center text-slate-400">No sales recorded for this period.</td></tr>
                          ) : (
                            reportData.dailyBreakdown.map((row: any) => (
                              <tr key={row.date}>
                                <td className="py-3">{row.date}</td>
                                <td className="py-3">{row.orders}</td>
                                <td className="py-3">{row.quantity}</td>
                                <td className="py-3 font-semibold">₱{row.revenue?.toLocaleString()}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
              {reportType === "cancelled" && (
                <div className="space-y-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-100 text-slate-500 dark:border-slate-800">
                        <tr>
                          <th className="pb-3 font-medium">Order ID</th>
                          <th className="pb-3 font-medium">Customer Email</th>
                          <th className="pb-3 font-medium">Total Amount</th>
                          <th className="pb-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {!Array.isArray(reportData) || reportData.length === 0 ? (
                          <tr><td colSpan={4} className="py-4 text-center text-slate-400">No cancelled orders found.</td></tr>
                        ) : (
                          reportData.map((order: any) => (
                            <tr key={order.id}>
                              <td className="py-3 font-mono text-[11px]">{order.id}</td>
                              <td className="py-3">{order.customerEmail || order.userId || "N/A"}</td>
                              <td className="py-3 font-semibold">₱{Number(order.totalAmount || order.total || 0).toLocaleString()}</td>
                              <td className="py-3">
                                <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
                                  {order.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {reportType === "inventory" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 text-slate-500 dark:border-slate-800">
                      <tr>
                        <th className="pb-3 font-medium">Product</th>
                        <th className="pb-3 font-medium">Category</th>
                        <th className="pb-3 font-medium">Stock Qty</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {!Array.isArray(reportData) || reportData.length === 0 ? (
                        <tr><td colSpan={4} className="py-4 text-center text-slate-400">No inventory products found.</td></tr>
                      ) : (
                        reportData.map((p: any) => (
                          <tr key={p.id}>
                            <td className="py-3 font-medium">{p.productName}</td>
                            <td className="py-3">{p.category}</td>
                            <td className="py-3 font-bold">{p.stockQty}</td>
                            <td className="py-3">
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                {p.stockStatus}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              {reportType === "transactions" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 text-slate-500 dark:border-slate-800">
                      <tr>
                        <th className="pb-3 font-medium">Order ID</th>
                        <th className="pb-3 font-medium">Customer</th>
                        <th className="pb-3 font-medium">Total Amount</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {!Array.isArray(reportData) || reportData.length === 0 ? (
                        <tr><td colSpan={4} className="py-4 text-center text-slate-400">No transactions found.</td></tr>
                      ) : (
                        reportData.map((tx: any) => (
                          <tr key={tx.id}>
                            <td className="py-3 font-mono text-[11px]">{tx.id}</td>
                            <td className="py-3">{tx.customerEmail || "Guest"}</td>
                            <td className="py-3 font-semibold">₱{Number(tx.totalAmount || tx.total || 0).toLocaleString()}</td>
                            <td className="py-3">{tx.status}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              {reportType === "customers" && reportData && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 dark:border-purple-900 dark:bg-purple-950/30">
                      <p className="text-xs font-medium text-purple-800 dark:text-purple-300">Unique Active Customers</p>
                      <p className="mt-1 text-2xl font-bold text-purple-900 dark:text-purple-200">{reportData.totalCustomers}</p>
                    </div>
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                      <p className="text-xs font-medium text-blue-800 dark:text-blue-300">Total Orders Processed</p>
                      <p className="mt-1 text-2xl font-bold text-blue-900 dark:text-blue-200">{reportData.totalOrdersProcessed}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/30">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-50 mb-1">Customer Insights Summary</h3>
                    <p className="text-xs text-slate-500">
                      Across all recorded store history, you have maintained an engagement base of {reportData.totalCustomers} unique buyer accounts generating a total of {reportData.totalOrdersProcessed} orders.
                    </p>
                  </div>
                </div>
              )}
              {(reportType === "inventory" || reportType === "cancelled" || reportType === "transactions") && totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-xs text-slate-500">
                    Page <span className="font-semibold text-slate-900 dark:text-slate-100">{currentPage}</span> of <span className="font-semibold text-slate-900 dark:text-slate-100">{totalPages}</span>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => fetchReport(currentPage - 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => fetchReport(currentPage + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}