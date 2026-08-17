import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProducts } from "@/data/products";
import Image from "next/image";
import imageURLFormatter from "@/lib/imageUrlFormatter";
import { BoxIcon, HomeIcon } from "lucide-react";
import ProductCategoryBadge from "@/components/custom/adminDashboardParts/product-category-badge";
import numeral from 'numeral';
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import ToggleAddCartButton from "./toggle-addCart-button";
import { getUserAddedCart } from "@/data/shopcart";
import { auth } from "@/firebase/server";
import { DecodedIdToken } from "firebase-admin/auth";
import { cookies } from "next/headers"; 
import CategorySideBar from "./categories-sidebar";
import TrackProductClick from "./track-product-click";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export type ProductCategory = "Cleaning-Agent" | "Detergent" | "Liquid-Soap" | "Soap-Bar" | "Car-Care";

const VALID_CATEGORIES: ProductCategory[] = [
  "Cleaning-Agent",
  "Detergent",
  "Liquid-Soap",
  "Soap-Bar",
  "Car-Care",
];

const sanitizeProduct = (product: any) => ({
  ...product,
  created: product.created?.toDate ? product.created.toDate().toISOString() : product.created,
  updated: product.updated?.toDate ? product.updated.toDate().toISOString() : product.updated,
  updatedAt: product.updatedAt?.toDate ? product.updatedAt.toDate().toISOString() : product.updatedAt,
});

export default async function ProductCatalog({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> | { [key: string]: string | string[] | undefined }
}) {
  try {
    const resolvedParams = searchParams instanceof Promise ? await searchParams : searchParams;
    
    const parsedPage = parseInt(resolvedParams?.page as string);
    const page = isNaN(parsedPage) ? 1 : parsedPage;
    
    const productName = ((resolvedParams?.productName as string) || (resolvedParams?.q as string) || "").trim();
    const rawCategory = resolvedParams?.productCategory as string;

    const productCategory: ProductCategory | undefined = VALID_CATEGORIES.includes(rawCategory as ProductCategory)
      ? (rawCategory as ProductCategory)
      : undefined;

    let data: any[] = [];
    let totalPages = 1;
    let isShowingRelated = false;

    try {
      const productResult = await getProducts({
        pagination: { page, pageSize: 6 },
        filters: {
          productStatus: ["Active"],
          ...(productName ? { productName } : {}),
          ...(productCategory ? { productCategory: [productCategory] } : {}),
        }
      });
      data = productResult.data.map(sanitizeProduct);
      totalPages = productResult.totalPages;
    } catch (e) {
      console.error("getProducts error:", e);
    }

    if (data.length === 0 && productName.includes(" ")) {
      try {
        const primaryKeyword = productName.split(" ")[0];
        const relatedResult = await getProducts({
          pagination: { page: 1, pageSize: 6 },
          filters: {
            productStatus: ["Active"],
            productName: primaryKeyword,
            ...(productCategory ? { productCategory: [productCategory] } : {}),
          }
        });

        if (relatedResult.data.length > 0) {
          data = relatedResult.data.map(sanitizeProduct);
          totalPages = relatedResult.totalPages;
          isShowingRelated = true;
        }
      } catch (e) {
        console.error("Related products error:", e);
      }
    }

    let userCart: Record<string, number> = {};
    try {
      userCart = await getUserAddedCart();
    } catch (e) {
      console.error("getUserAddedCart error:", e);
    }

    let verifiedToken: DecodedIdToken | null = null;
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get("firebaseAuthToken")?.value;
      if (token) {
        verifiedToken = await auth.verifyIdToken(token);
      }
    } catch (e) {
      verifiedToken = null;
    }

    return (
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          <aside className="md:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Filter Catalog</CardTitle>
              </CardHeader>
              <CardContent>
                <CategorySideBar />
              </CardContent>
            </Card>
          </aside>

          <main className="md:col-span-3 space-y-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold tracking-tight">Product Catalog</h1>
              <p className="text-sm text-muted-foreground">
                Browse and search our available catalog items.
              </p>
            </div>

            {isShowingRelated && (
              <div className="p-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md">
                No exact match found for <strong>"{productName}"</strong>. Showing closely related products:
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data && data.length > 0 ? (
                data.map((product) => (
                  <Card key={product.id} className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
                    <div className="h-48 w-full relative bg-sky-50 text-zinc-400 flex items-center justify-center shrink-0">
                      
                      {(!verifiedToken || !verifiedToken.admin) && (
                        <div className="absolute top-2 right-2 z-10">
                         <ToggleAddCartButton 
                          isInCart={Boolean(userCart[product.id])} 
                          productId={product.id} 
                          quantity={userCart[product.id] || 0}
                          stockQty={product.stockQty}            
                          productName={product.productName}
                          price={product.price}
                         />
                        </div>
                      )}

                      {product.images?.[0] ? (
                        <Image 
                          fill 
                          className="object-cover" 
                          src={imageURLFormatter(product.images[0])} 
                          alt={product.productName || "Product image"} 
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1">
                          <HomeIcon className="h-8 w-8 text-zinc-300" />
                          <small className="text-xs text-zinc-400">No Image</small>
                        </div>
                      )}
                    </div>

                    <CardContent className="p-5 flex flex-col flex-1 justify-between gap-4">
                      <div className="space-y-3">
                        <span className="font-medium text-base">{product.productName}</span>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <BoxIcon className="h-4 w-4" />
                            <span>Stock: {product.stockQty}</span>
                          </div>
                          <ProductCategoryBadge productCategory={product.productCategory} />
                        </div>

                        <p className="text-2xl font-bold text-foreground">
                          ₱{numeral(product.price).format("0,0.00")}
                        </p>
                      </div>
                      <TrackProductClick product={product} />

                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No products found matching your active category or search criteria.
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 py-8">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pageNum = i + 1;
                  const paginationParams = new URLSearchParams();
                  if (productName) paginationParams.set("productName", productName);
                  if (productCategory) paginationParams.set("productCategory", productCategory);
                  paginationParams.set("page", `${pageNum}`);

                  const isActive = page === pageNum;

                  return isActive ? (
                    <Button key={pageNum} disabled variant="default" size="sm">
                      {pageNum}
                    </Button>
                  ) : (
                    <Link
                      key={pageNum}
                      href={`/catalog?${paginationParams.toString()}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      {pageNum}
                    </Link>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    );
  } catch (error: any) {
    console.error("Critical Catalog Render Crash:", error);
    return (
      <div className="container mx-auto px-4 py-12 text-center text-red-600">
        <h2 className="text-xl font-bold">Failed to load product catalog.</h2>
        <p className="text-sm mt-2">{error?.message || "An unexpected error occurred."}</p>
      </div>
    );
  }
}