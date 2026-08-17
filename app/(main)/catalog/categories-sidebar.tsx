"use client"

import { Suspense, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import SearchForm from "./search-form"
import { logEvent } from "firebase/analytics"
import { analytics } from "@/firebase/client"

const itemsCategory = [
  { label: "All Categories", value: "" },
  { label: "Cleaning Agent", value: "Cleaning-Agent" },
  { label: "Detergent", value: "Detergent" },
  { label: "Liquid Soap", value: "Liquid-Soap" },
  { label: "Soap Bar", value: "Soap-Bar" },
  { label: "Car Care", value: "Car-Care" },
]

export default function CategorySideBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const currentCategory = searchParams.get("productCategory") ?? ""
  const currentSearch = searchParams.get("productName") ?? ""

  const handleCategoryChange = (categoryValue: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (categoryValue) {
      params.set("productCategory", categoryValue)
    } else {
      params.delete("productCategory")
    }

    params.set("page", "1")

    if (analytics) {
      logEvent(analytics, "view_item_list", {
        item_list_id: "product_category_filter",
        item_list_name: categoryValue || "All Categories",
      })
    }

    startTransition(() => {
      router.push(`/catalog?${params.toString()}`)
    })
  }

  const clearFilters = () => {
    startTransition(() => {
      router.push("/catalog")
    })
  }

  const hasActiveFilters = Boolean(currentCategory || currentSearch)

  return (
    <div className="space-y-5">
      <Suspense fallback={<div className="h-10 animate-pulse bg-muted rounded" />}>
        <SearchForm />
      </Suspense>

      <Separator />

      {hasActiveFilters && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Active filters</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear all
          </Button>
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-sm font-medium">Categories</Label>
        <div className="flex flex-col space-y-1">
          {itemsCategory.map((item) => {
            const isActive = currentCategory === item.value

            return (
              <Button
                key={item.value || "all"}
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                disabled={isPending}
                onClick={() => handleCategoryChange(item.value)}
                className={`justify-start font-normal ${
                  isActive ? "font-semibold text-primary" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}