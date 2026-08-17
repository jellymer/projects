"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, useTransition } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Boxes, Tag, Loader2 } from "lucide-react"

export default function StockFilters({
  defaultSearch = "",
  defaultStockStatus = "All",
  defaultProductStatus = "All",
}: {
  defaultSearch?: string
  defaultStockStatus?: string
  defaultProductStatus?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [search, setSearch] = useState(defaultSearch)
  const [stockStatus, setStockStatus] = useState(defaultStockStatus)
  const [productStatus, setProductStatus] = useState(defaultProductStatus)

  useEffect(() => {
    setSearch(defaultSearch)
    setStockStatus(defaultStockStatus || "All")
    setProductStatus(defaultProductStatus || "All")
  }, [defaultSearch, defaultStockStatus, defaultProductStatus])

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value && value !== "All" && value !== "all") {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    params.set("page", "1")

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`)
    })
  }

  useEffect(() => {
    const currentSearchParam = searchParams.get("search") || ""
    if (search === currentSearchParam) return

    const timer = setTimeout(() => {
      updateUrl("search", search)
    }, 400)

    return () => clearTimeout(timer)
  }, [search])

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-6 space-y-1">
          <label htmlFor="inventory-search" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 text-slate-400" />
              Search Inventory
            </span>
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="inventory-search"
              type="text"
              placeholder="Search products by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
            />
          </div>
        </div>
        <div className="md:col-span-3 space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Boxes className="h-3.5 w-3.5 text-slate-400" />
            Stock Status
          </label>
          <Select
            value={stockStatus}
            onValueChange={(val) => {
              if (val !== null) {
                setStockStatus(val)
                updateUrl("stockStatus", val)
              }
            }}
          >
            <SelectTrigger className="h-9 rounded-lg border border-slate-200 bg-white text-xs dark:border-slate-800 dark:bg-slate-950">
              <SelectValue placeholder="All Stock Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  All
                </span>
              </SelectItem>
              <SelectItem value="Good">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Good
                </span>
              </SelectItem>
              <SelectItem value="Low">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Low
                </span>
              </SelectItem>
              <SelectItem value="Critical">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Critical
                </span>
              </SelectItem>
              <SelectItem value="Out-of-Stock">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-rose-600" />
                  Out of stock
                </span>
              </SelectItem>
              <SelectItem value="Unset">
                <span className="flex items-center gap-2 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700" />
                  Unset
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-3 space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-slate-400" />
            Product Status
          </label>
          <Select
            value={productStatus}
            onValueChange={(val) => {
              if (val !== null) {
                setProductStatus(val)
                updateUrl("productStatus", val)
              }
          }}>
            <SelectTrigger className="h-9 rounded-lg border border-slate-200 bg-white text-xs dark:border-slate-800 dark:bg-slate-950">
              <SelectValue placeholder="All Product Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  All
                </span>
              </SelectItem>
              <SelectItem value="Active">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Active
                </span>
              </SelectItem>
              <SelectItem value="Inactive">
                <span className="flex items-center gap-2 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  Inactive
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}