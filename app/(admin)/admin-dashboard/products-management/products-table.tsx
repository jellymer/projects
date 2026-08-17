"use client"

import { useState } from "react"
import Link from "next/link"
import numeral from "numeral"
import { Eye, Pencil, ChevronLeft, ChevronRight, PackageX } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import ProductCategoryBadge from "@/components/custom/adminDashboardParts/product-category-badge"
import ProductStatusBadge from "@/components/custom/adminDashboardParts/product-status-badge"
import ProductStockStatusBadge from "@/components/custom/adminDashboardParts/product-stockStatus-badge"
import ProductDetailsModal from "@/components/custom/adminDashboardParts/product-details-modal"

export default function ProductsTable({
  data,
  totalPages,
  page = 1,
  search = "",
  category = "",
  status = "",
}: {
  data: any[]
  totalPages: number
  page?: number
  search?: string
  category?: string
  status?: string
}) {
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenModal = (product: any) => {
    setSelectedProduct(product)
    setIsModalOpen(true)
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-900">
          <PackageX className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-50">
          No Products Found
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {search || category || status
            ? "No catalog items match the selected filter criteria."
            : "There are no entries available in the catalog yet."}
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
    if (category && category !== "all") params.set("category", category)
    if (status && status !== "all") params.set("status", status)

    return `/admin-dashboard/products-management?${params.toString()}`
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
              <tr>
                <th className="px-4 py-3 font-semibold">Product Name</th>
                <th className="px-4 py-3 font-semibold text-right">Price</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold text-center">Stock Qty</th>
                <th className="px-4 py-3 font-semibold">Stock Status</th>
                <th className="px-4 py-3 font-semibold">Product Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                >
                  {/* Product Name */}
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-50">
                    {product.productName}
                  </td>

                  {/* Price */}
                  <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-slate-50">
                    ₱{numeral(product.price).format("0,0.00")}
                  </td>

                  {/* Category */}
                  <td className="px-4 py-3">
                    <ProductCategoryBadge productCategory={product.productCategory} />
                  </td>

                  {/* Stock Qty */}
                  <td className="px-4 py-3 text-center font-mono text-slate-700 dark:text-slate-300 font-semibold">
                    {product.stockQty}
                  </td>

                  {/* Badges */}
                  <td className="px-4 py-3">
                    <ProductStockStatusBadge stockStatus={product.stockStatus} />
                  </td>

                  <td className="px-4 py-3">
                    <ProductStatusBadge productStatus={product.productStatus} />
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(product)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>

                      <Link
                        href={`/admin-dashboard/products-management/edit/${product.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        title="Edit Product"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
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

      {/* Product View Modal */}
      <ProductDetailsModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}