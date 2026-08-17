"use client";

import { useState, useRef, useEffect } from "react";
import { BarChart3, Download, Printer, Loader2, ChevronDown, ExternalLink } from "lucide-react";
import { getInventoryReportData } from "../reports/actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function ReportDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleExcelExport = async () => {
    setIsOpen(false);
    setIsGenerating(true);
    try {
      const res = await getInventoryReportData();
      if (!res.success || !res.products) {
        toast.error("Failed to fetch report data");
        return;
      }

      const products = res.products;
      if (products.length === 0) {
        toast.info("No products found.");
        return;
      }

      const headers = ["ID", "Product Name", "Category", "Price (PHP)", "Stock Qty", "Stock Status", "Product Status"];
      const csvRows = products.map((p : any) => [
        `"${p.id}"`,
        `"${p.productName.replace(/"/g, '""')}"`,
        `"${p.category.replace(/"/g, '""')}"`,
        p.price,
        p.stockQty,
        `"${p.stockStatus}"`,
        `"${p.productStatus}"`,
      ]);

      const csvContent = [headers.join(","), ...csvRows.map((r : any) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `inventory_report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Excel/CSV report downloaded successfully!");
    } catch (error) {
      toast.error("Failed to export Excel report.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isGenerating}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50 transition-colors dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        {isGenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <BarChart3 className="h-4 w-4" />
        )}
        <span>Generate Report</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-800 dark:bg-slate-950 z-50">
          <button
            type="button"
            onClick={handleExcelExport}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export to Excel (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              router.push("/admin-dashboard/reports");
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            <ExternalLink className="h-4 w-4 text-blue-600" />
            <span>Open Full Reports Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
}