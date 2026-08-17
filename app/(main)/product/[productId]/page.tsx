import ProductStockStatusBadge from "@/components/custom/adminDashboardParts/product-stockStatus-badge";
import { getProductById } from "@/data/products";
import ReactMarkdown from "react-markdown";
import numeral from 'numeral';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Image from "next/image";
import BackButton from "./back-button";
import { ShoppingCartIcon, HomeIcon } from "lucide-react";
import Link from "next/link";
import ProductCategoryBadge from "@/components/custom/adminDashboardParts/product-category-badge";
import { notFound } from "next/navigation";
import imageURLFormatter from "@/lib/imageUrlFormatter";
import { Card, CardContent } from "@/components/ui/card";
import TrackProductView from "./track-product-view";

export const dynamic = "force-dynamic";

const sanitizeProduct = (product: any) => ({
  ...product,
  created: product.created?.toDate ? product.created.toDate().toISOString() : product.created,
  updated: product.updated?.toDate ? product.updated.toDate().toISOString() : product.updated,
  updatedAt: product.updatedAt?.toDate ? product.updatedAt.toDate().toISOString() : product.updatedAt,
});

export default async function Product({ params }: { params: Promise<any> }) {
  const paramsValue = await params;
  const rawProduct = await getProductById(paramsValue.productId);

  if (!rawProduct) {
    notFound();
  }

  const product = sanitizeProduct(rawProduct);

  const images = product.images ?? [];
  const hasImages = images.length > 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <TrackProductView product={product} />
      <Card className="overflow-hidden border shadow-lg bg-background p-6">
        <CardContent className="p-0">
          <div className="grid grid-cols-[1fr_500px] gap-6 items-start">
            <div className="flex flex-col justify-between border-r pr-6">
              <div className="rounded-lg overflow-hidden border bg-sky-50">
                <Carousel className="w-full">
                  <CarouselContent>
                    {hasImages ? (
                      images.map((image: string, index: number) => (
                        <CarouselItem key={image}>
                          <div className="relative h-[70vh] min-h-80 w-full bg-sky-50">
                            <Image
                              src={imageURLFormatter(image)}
                              alt={`Image ${index + 1}`}
                              fill
                              sizes="(max-width: 768px) 100vw, 50vw"
                              className="object-cover"
                            />
                          </div>
                        </CarouselItem>
                      ))
                    ) : (
                      <CarouselItem>
                        <div className="relative h-[70vh] min-h-80 w-full bg-sky-50 flex flex-col items-center justify-center text-zinc-400 gap-2">
                          <HomeIcon className="h-16 w-16 text-zinc-300" />
                          <span className="text-sm font-medium text-zinc-400">No Image Available</span>
                        </div>
                      </CarouselItem>
                    )}
                  </CarouselContent>
                  
                  {hasImages && images.length > 1 && (
                    <>
                      <CarouselPrevious className="translate-x-16 size-12" />
                      <CarouselNext className="-translate-x-16 size-12" />
                    </>
                  )}
                </Carousel>
              </div>
              
              <div className="pt-6">
                <BackButton />
              </div>
            </div>
            <div className="bg-sky-200 p-8 rounded-xl flex flex-col gap-6 shadow-inner">
              <div className="flex flex-col gap-6 w-full px-2">
                <h1 className="text-3xl font-light text-zinc-900 border-b border-sky-300 pb-4">
                  {product.productName}
                </h1>

                <h3 className="text-2xl font-light text-zinc-900">
                  Current Stock: {numeral(product.stockQty).format("0")}
                </h3>

                <h2 className="text-3xl font-light text-zinc-900">
                  ₱{numeral(product.price).format("0,0")}
                </h2>

                <div className="flex gap-10">
                  <div className="flex flex-col gap-2">
                    <span className="text-sm text-zinc-600">Category:</span>
                    <ProductCategoryBadge
                      productCategory={product.productCategory}
                      className="mr-auto text-base"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-sm text-zinc-600">Stock Status:</span>
                    <ProductStockStatusBadge
                      stockStatus={product.stockStatus}
                      className="mr-auto text-base"
                    />
                  </div>
                </div>

                {product.description && (
                  <div className="space-y-2 pt-4 border-t border-sky-300">
                    <span className="text-sm font-medium text-zinc-700">Description:</span>
                    <div className="prose prose-sm prose-zinc max-w-none text-zinc-700 leading-relaxed">
                      <ReactMarkdown>{product.description}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 pb-2 border-t border-sky-300 px-2 mt-2">
                <Link
                  href="/shopcart"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-800 transition-colors w-full"
                >
                  <ShoppingCartIcon className="h-4 w-4" />
                  <span>Buy Now</span>
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}