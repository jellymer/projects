"use client";

import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";

export function AuditClientActions({ logs }: { logs: any[] }) {
  const handleDownloadCSV = () => {
    if (!logs || logs.length === 0) return;

    const headers = ["Timestamp", "Actor Email", "Action", "Target Type", "Target ID", "Details"];
    const rows = logs.map((log) => [
      `"${log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}"`,
      `"${log.actorEmail || ""}"`,
      `"${log.action || ""}"`,
      `"${log.targetType || ""}"`,
      `"${log.targetId || ""}"`,
      `"${JSON.stringify(log.changes || log.details || {}).replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `audit_trail_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleDownloadCSV} className="h-8 text-xs">
        <Download className="mr-1.5 h-3.5 w-3.5" />
        Export CSV
      </Button>
      <Button variant="outline" size="sm" onClick={handlePrint} className="h-8 text-xs">
        <Printer className="mr-1.5 h-3.5 w-3.5" />
        Print Report
      </Button>
    </div>
  );
}