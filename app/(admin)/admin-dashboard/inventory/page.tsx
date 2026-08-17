import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import StocksTable from "./stocks-table-all";
import StockFilters from "./stock-filters";
import ReportDropdown from "./report-dropdown";

export default async function Inventory({
  searchParams,
}: {
  searchParams?: Promise<{
    page?: string
    search?: string
    stockStatus?: string
    productStatus?: string
  }>
}) {
  const searchParamsValue = await searchParams

  const page = searchParamsValue?.page ? parseInt(searchParamsValue.page) : 1
  const search = searchParamsValue?.search || ""
  const stockStatus = searchParamsValue?.stockStatus || "all"
  const productStatus = searchParamsValue?.productStatus || "all"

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
            Inventory Management
          </h1>
          <p className="text-xs text-slate-500">
            Track stock levels, safety thresholds, and availability statuses across all catalog items.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ReportDropdown />
        </div>
      </div>

      <StockFilters
        defaultSearch={search}
        defaultStockStatus={stockStatus}
        defaultProductStatus={productStatus}
      />

      <StocksTable
        page={page}
        search={search}
        stockStatus={stockStatus}
        productStatus={productStatus}
      />
    </div>
  )
}