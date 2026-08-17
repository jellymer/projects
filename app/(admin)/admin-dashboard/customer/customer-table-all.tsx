"use client"

import { useState } from "react"
import Link from "next/link"
import { Eye, ChevronLeft, ChevronRight, UserX, MapPin, Phone, Mail } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { UserInfo } from "@/types/userInfo"
import CustomerDetailsModal from "@/components/custom/adminDashboardParts/customer-details-modal"

export default function CustomerTableAll({
  data = [],
  totalPages,
  page = 1,
  search = "",
}: {
  data: UserInfo[]
  totalPages: number
  page?: number
  search?: string
}) {
  const [selectedCustomer, setSelectedCustomer] = useState<UserInfo | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const customersOnly = data.filter(
    (customer) => (customer as any).role !== "admin" && !(customer as any).isAdmin
  )

  const handleOpenModal = (customer: UserInfo) => {
    setSelectedCustomer(customer)
    setIsModalOpen(true)
  }

  if (!customersOnly || customersOnly.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-900">
          <UserX className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-50">
          No Customers Found
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {search
            ? `No customer record matches "${search}".`
            : "There are no registered customer accounts available."}
        </p>
      </div>
    )
  }

  const prevPage = page > 1 ? page - 1 : 1
  const nextPage = page < totalPages ? page + 1 : totalPages

  const formatFullAddress = (customer: UserInfo) => {
    const parts = [
      customer.address1,
      customer.address2,
      customer.city,
      customer.postCode,
    ].filter(Boolean)

    return parts.length > 0 ? parts.join(", ") : "No address on file"
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Contact No.</th>
                <th className="px-4 py-3 font-semibold">Address</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customersOnly.map((customer) => (
                <tr
                  key={customer.uid || customer.email}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-50">
                    {customer.name || "N/A"}
                  </td>

                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span>{customer.email || "N/A"}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{customer.contactNo || "N/A"}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-slate-500 max-w-65 truncate">
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{formatFullAddress(customer)}</span>
                    </div>
                  </td>

                  {/* View */}
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin-dashboard/customer/view/${customer.uid || (customer as any).id}`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className: "h-7 px-2.5 text-[11px] gap-1",
                      })}
                      title="View Details"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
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
                href={`/admin-dashboard/customer?page=${prevPage}${
                  search ? `&search=${encodeURIComponent(search)}` : ""
                }`}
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
                      href={`/admin-dashboard/customer?page=${pageNum}${
                        search ? `&search=${encodeURIComponent(search)}` : ""
                      }`}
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
                href={`/admin-dashboard/customer?page=${nextPage}${
                  search ? `&search=${encodeURIComponent(search)}` : ""
                }`}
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
      {/*Customer Details*/}
      <CustomerDetailsModal
        customer={selectedCustomer}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}