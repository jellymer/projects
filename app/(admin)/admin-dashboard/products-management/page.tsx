import Link from "next/link";
import { Plus, ArrowLeft, Package } from "lucide-react";
import ProductsTable from "./products-table";
import ProductFilters from "./product-filters";
import { getProducts } from "@/data/products";

export default async function ProductsManagement({
  searchParams,
}: {
  searchParams?: Promise<{
    page?: string
    search?: string
    category?: string
    status?: string
  }>
}) {
  const searchParamsValue = await searchParams

  const page = searchParamsValue?.page ? parseInt(searchParamsValue.page) : 1
  const search = searchParamsValue?.search || ""
  const category = searchParamsValue?.category || "all"
  const status = searchParamsValue?.status || "all"

  // Fetch data
  const { data, totalPages } = await getProducts({
    filters: {
      productName: search || null,
      productCategory: category && category !== "all" ? [category as any] : null,
      productStatus: status && status !== "all" ? [status as any] : null,
    },
    pagination: {
      page,
      pageSize: 5,
    },
  })

  // Deep clone to plain JSON to strip non-serializable Firestore Timestamps
  const serializedData = JSON.parse(JSON.stringify(data))

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header Bar */}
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
            Product Catalog
          </h1>
          <p className="text-xs text-slate-500">
            Manage store offerings, pricing, categories, and active publishing statuses.
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin-dashboard/products-management/new"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Product Filters */}
      <ProductFilters
        defaultSearch={search}
        defaultCategory={category}
        defaultStatus={status}
      />

      {/* Products Data Table */}
      <ProductsTable
        data={serializedData}
        totalPages={totalPages}
        page={page}
        search={search}
        category={category}
        status={status}
      />
    </div>
  )
}