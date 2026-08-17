import Link from "next/link"
import { Pencil, ChevronLeft, ChevronRight, PackageX } from "lucide-react"

import { getProducts } from "@/data/products"
import { buttonVariants } from "@/components/ui/button"
import ProductStatusBadge from "@/components/custom/adminDashboardParts/product-status-badge"
import ProductStockStatusBadge from "@/components/custom/adminDashboardParts/product-stockStatus-badge"

export default async function StocksTable({
  page = 1,
  search = "",
  stockStatus = "",
  productStatus = "",
}: {
  page?: number
  search?: string
  stockStatus?: string
  productStatus?: string
}) {
  const { data, totalPages } = await getProducts({
    filters: {
      productName: search || null,
      stockStatus: stockStatus && stockStatus !== "all" ? [stockStatus as any] : null,
      productStatus: productStatus && productStatus !== "all" ? [productStatus as any] : null,
    },
    pagination: {
      page,
      pageSize: 10,
    },
  })

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-900">
          <PackageX className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-50">
          No Inventory Records Found
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {search || stockStatus || productStatus
            ? "No stock entries match the selected filter parameters."
            : "There are no stock entries available to display."}
        </p>
      </div>
    )
  }

  const prevPage = page > 1 ? page - 1 : 1
  const nextPage = page < totalPages ? page + 1 : totalPages

  const createPageUrl = (targetPage: number) => {
    const params = new URLSearchParams()
    params.set("page", targetPage.toString())
    if (search) params.set("search", search)
    if (stockStatus && stockStatus !== "all") params.set("stockStatus", stockStatus)
    if (productStatus && productStatus !== "all") params.set("productStatus", productStatus)

    return `/admin-dashboard/inventory?${params.toString()}`
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
            <tr>
              <th className="px-4 py-3 font-semibold">
                Product Name
              </th>
              <th className="px-4 py-3 font-semibold text-center">
                Current Stock
              </th>
              <th className="px-4 py-3 font-semibold text-center">
                Critical Level
              </th>
              <th className="px-4 py-3 font-semibold text-center">
                Est. Weekly Sales
              </th>
              <th className="px-4 py-3 font-semibold">
                Stock Status
              </th>
              <th className="px-4 py-3 font-semibold">
                Product Status
              </th>
              <th className="px-4 py-3 font-semibold text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.map((product) => {
              const productId = product.id || (product as any).uid;

              return (
                <tr key={productId} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-50">
                    {product.productName}
                  </td>
                  <td className="px-4 py-3 text-center font-mono font-bold">
                    <span
                      className={
                        product.stockStatus === "Critical" || product.stockQty <= (product.criticalLevel || 0)
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-900 dark:text-slate-50"
                    }>
                      {product.stockQty}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-slate-500">
                    {product.criticalLevel ?? "N/A"}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-slate-500">
                    {product.safetyStock ?? "N/A"}
                  </td>
                  <td className="px-4 py-3">
                    <ProductStockStatusBadge stockStatus={product.stockStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <ProductStatusBadge productStatus={product.productStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin-dashboard/inventory/edit/${productId}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      title="Edit Inventory"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/*Pagination*/}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/50">
          <p className="text-xs text-slate-500">
            Page <span className="font-semibold text-slate-900 dark:text-slate-50">{page}</span> of{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-50">{totalPages}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <Link
              href={createPageUrl(prevPage)}
              aria-disabled={page <= 1}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: `h-8 px-2.5 text-xs ${page <= 1 ? "pointer-events-none opacity-50" : ""}`,
              })}
            >
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />
              <span>Prev</span>
            </Link>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1
                const isActive = page === pageNum

                return (
                  <Link
                    key={pageNum}
                    href={createPageUrl(pageNum)}
                    className={buttonVariants({
                      variant: isActive ? "default" : "outline",
                      size: "sm",
                      className: `h-8 w-8 p-0 text-xs font-semibold ${
                        isActive ? "pointer-events-none bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900" : ""
                      }`,
                    })}
                  >
                    {pageNum}
                  </Link>
                )
              })}
            </div>

            <Link
              href={createPageUrl(nextPage)}
              aria-disabled={page >= totalPages}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: `h-8 px-2.5 text-xs ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`,
              })}
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}