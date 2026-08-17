"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";

export function AuditFilters({ search, actionFilter }: { search: string; actionFilter: string }) {
  const actions = ["All", "product.created", "order.status_updated", "product.updated", "inventory.updated", "inventory.stock_updated"];

  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-between items-center print:hidden">
      <div className="flex gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto">
        {actions.map((act) => {
          const isActive = actionFilter === act;
          return (
            <Link
              key={act}
              href={`/admin-dashboard/audit-trail?action=${act}${search ? `&search=${search}` : ""}`}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                isActive
                  ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400"
              }`}
            >
              {act === "All" ? "All Actions" : act}
            </Link>
          );
        })}
      </div>

      <form method="GET" action="/admin-dashboard/audit-trail" className="relative w-full sm:w-72">
        {actionFilter && actionFilter !== "All" && (
          <input type="hidden" name="action" value={actionFilter} />
        )}
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search actor, target ID..."
          className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
        />
        
        {search && (
          <Link
            href={`/admin-dashboard/audit-trail${actionFilter && actionFilter !== "All" ? `?action=${actionFilter}` : ""}`}
            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Clear search"
          >
            <X className="h-4 w-4" />
          </Link>
        )}
      </form>
    </div>
  );
}