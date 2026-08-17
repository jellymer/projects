"use client"

import { useEffect, useTransition } from "react"
import { useForm, Controller, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useRouter, useSearchParams } from "next/navigation"
import { useDebounce } from "use-debounce"
import { X, Loader2 } from "lucide-react"
import { logEvent } from "firebase/analytics"
import { analytics } from "@/firebase/client"

const formSchema = z.object({
  productName: z.string().optional(),
})

export default function SearchForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: searchParams.get("productName") ?? "",
    },
  })

  const productName = useWatch({
    control: form.control,
    name: "productName",
  })

  const [debouncedProductName] = useDebounce(productName, 300)

  const executeSearch = (searchTerm: string) => {
    const currentParam = searchParams.get("productName") ?? ""
    const trimmedTerm = searchTerm.trim()

    if (trimmedTerm === currentParam) return

    if (trimmedTerm && analytics) {
      logEvent(analytics, "search", {
        search_term: trimmedTerm,
      })
    }

    const currentUrlParams = new URLSearchParams(window.location.search)

    if (trimmedTerm) {
      currentUrlParams.set("productName", trimmedTerm)
    } else {
      currentUrlParams.delete("productName")
    }

    currentUrlParams.set("page", "1")

    startTransition(() => {
      router.push(`/catalog?${currentUrlParams.toString()}`)
      router.refresh()
    })
  }

  useEffect(() => {
    if (debouncedProductName !== undefined) {
      executeSearch(debouncedProductName)
    }
  }, [debouncedProductName])

  const handleFormSubmit = form.handleSubmit((data) => {
    executeSearch(data.productName ?? "")
  })

  const handleClear = () => {
    form.setValue("productName", "")
    executeSearch("")
  }

  return (
    <form onSubmit={handleFormSubmit} className="w-full">
      <Controller
        name="productName"
        control={form.control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="productName">Search Products</FieldLabel>
            
            <div className="relative flex items-center">
              <Input
                {...field}
                id="productName"
                placeholder="Search by name..."
                autoComplete="off"
                className="pr-8"
              />

              {isPending ? (
                <div className="absolute right-2.5 text-muted-foreground animate-spin">
                  <Loader2 className="h-4 w-4" />
                </div>
              ) : field.value ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-2.5 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  aria-label="Clear search input"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </Field>
        )}
      />
    </form>
  )
}