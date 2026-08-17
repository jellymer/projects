"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
    >
      <Printer className="h-4 w-4" />
      <span>Print Invoice</span>
    </button>
  );
}