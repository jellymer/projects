"use client"

import Image from "next/image"
import numeral from "numeral"
import ReactMarkdown from "react-markdown"
import { Package, Tag, Box, Layers, ImageOff } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator"
import ProductCategoryBadge from "@/components/custom/adminDashboardParts/product-category-badge"
import ProductStatusBadge from "@/components/custom/adminDashboardParts/product-status-badge"
import ProductStockStatusBadge from "@/components/custom/adminDashboardParts/product-stockStatus-badge"

interface ProductDetailsModalProps {
  product: any | null
  isOpen: boolean
  onClose: () => void
}

export default function ProductDetailsModal({
  product,
  isOpen,
  onClose,
}: ProductDetailsModalProps) {
  if (!product) return null

  const firstImage = product.images && product.images.length > 0 ? product.images[0] : null;
  
  const imageUrl = firstImage
    ? typeof firstImage === "string" && (firstImage.startsWith("http://") || firstImage.startsWith("https://"))
      ? firstImage
      : `https://firebasestorage.googleapis.com/v0/b/fire-homes-course.appspot.com/o/${encodeURIComponent(firstImage)}?alt=media`
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl w-[95vw] overflow-hidden p-0 gap-0 max-h-[90vh] flex flex-col">
        <DialogHeader className="bg-muted/40 border-b p-6 pb-4 pr-12 flex flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Package className="h-5 w-5 text-primary shrink-0" />
            <DialogTitle className="text-xl font-bold tracking-tight truncate">
              Product Details
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="p-6 md:p-8 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
            <div className="md:col-span-5 relative aspect-square w-full rounded-xl overflow-hidden border bg-muted/20 flex items-center justify-center">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={product.productName || "Product Image"}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                  <ImageOff className="h-10 w-10 mb-2 stroke-1" />
                  <span className="text-xs">No image available</span>
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">
                    {product.productName}
                  </h2>
                  <ProductStatusBadge productStatus={product.productStatus} />
                </div>
                <p className="text-3xl font-extrabold text-primary">
                  ₱{numeral(product.price).format("0,0.00")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg border bg-muted/20 p-4 flex flex-col items-center justify-center text-center space-y-1.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground font-medium">
                    <Box className="h-4 w-4 text-primary shrink-0" />
                    <span>Current Stock</span>
                  </div>
                  <p className="text-2xl font-bold font-mono text-foreground">
                    {numeral(product.stockQty).format("0,0")}
                  </p>
                </div>

                <div className="rounded-lg border bg-muted/20 p-4 flex flex-col items-center justify-center text-center space-y-2">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground font-medium">
                    <Layers className="h-4 w-4 text-primary shrink-0" />
                    <span>Stock Status</span>
                  </div>
                  <div className="flex justify-center items-center">
                    <ProductStockStatusBadge stockStatus={product.stockStatus} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                <Tag className="h-3.5 w-3.5 shrink-0" />
                <span className="font-medium">Category:</span>
                <ProductCategoryBadge productCategory={product.productCategory} />
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Description
            </h3>
            <div className="prose dark:prose-invert prose-sm max-w-none text-muted-foreground bg-muted/10 p-4 md:p-5 rounded-lg border leading-relaxed">
              {product.description ? (
                <ReactMarkdown>{product.description}</ReactMarkdown>
              ) : (
                <p className="text-xs italic text-muted-foreground">No description provided.</p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}