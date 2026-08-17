"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, useTransition } from "react"
import { Search, Loader2 } from "lucide-react"

export default function CustomerSearchForm({
  defaultValue = "",
}: {
  defaultValue?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [query, setQuery] = useState(defaultValue)

  useEffect(() => {
    setQuery(defaultValue)
  }, [defaultValue])

  const handleSearch = (term: string) => {
    setQuery(term)

    const params = new URLSearchParams(searchParams.toString())
    
    if (term) {
      params.set("search", term)
    } else {
      params.delete("search")
    }
    
    params.set("page", "1")

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`)
    })
  }

  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
      <input
        type="text"
        placeholder="Search by customer name, email, phone..."
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
      />
      {isPending && (
        <Loader2 className="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-slate-400" />
      )}
    </div>
  )
}