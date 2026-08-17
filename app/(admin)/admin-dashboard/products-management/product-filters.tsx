"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, useTransition } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, FolderKanban, Tag, Loader2 } from "lucide-react"

export default function ProductFilters({
  defaultSearch = "",
  defaultCategory = "all",
  defaultStatus = "all",
}: {
  defaultSearch?: string
  defaultCategory?: string
  defaultStatus?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [search, setSearch] = useState(defaultSearch)

  useEffect(() => {
    setSearch(defaultSearch)
  }, [defaultSearch])

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value && value !== "all") {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    params.set("page", "1")

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    })
  }

  useEffect(() => {
    const currentParam = searchParams.get("search") || ""
    if (search === currentParam) return

    const timer = setTimeout(() => {
      updateUrl("search", search)
    }, 400)

    return () => clearTimeout(timer)
  }, [search])

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        
        {/* Search Input (Spans 6 cols) */}
        <div className="md:col-span-6 space-y-1">
          <label htmlFor="product-search" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              Search Products
            </span>
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="product-search"
              type="text"
              placeholder="Search products by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
            />
          </div>
        </div>

        {/* Category Select Filter (Spans 3 cols) */}
        <div className="md:col-span-3 space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <FolderKanban className="h-3.5 w-3.5 text-slate-400" />
            Category
          </label>
          <Select
            value={defaultCategory}
            onValueChange={(val: string | null) => {
              if (val) updateUrl("category", val)
            }}
          >
            <SelectTrigger className="h-9 rounded-lg border border-slate-200 bg-white text-xs dark:border-slate-800 dark:bg-slate-950">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  All Categories
                </span>
              </SelectItem>
              <SelectItem value="Cleaning-Agent">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-cyan-500" />
                  Cleaning Agent
                </span>
              </SelectItem>
              <SelectItem value="Detergent">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Detergent
                </span>
              </SelectItem>
              <SelectItem value="Liquid-Soap">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  Liquid Soap
                </span>
              </SelectItem>
              <SelectItem value="Soap-Bar">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-purple-500" />
                  Soap Bar
                </span>
              </SelectItem>
              <SelectItem value="Car-Care">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Car Care
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status Select Filter (Spans 3 cols) */}
        <div className="md:col-span-3 space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-slate-400" />
            Status
          </label>
          <Select
            value={defaultStatus}
            onValueChange={(val: string | null) => {
              if (val) updateUrl("status", val)
            }}
          >
            <SelectTrigger className="h-9 rounded-lg border border-slate-200 bg-white text-xs dark:border-slate-800 dark:bg-slate-950">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  All Status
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