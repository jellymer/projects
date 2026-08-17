import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getProductById } from "@/data/products";
import EditProductForm from "./edit-product-form";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  if (!productId) {
    notFound();
  }

  const rawProduct = await getProductById(productId);

  //Null check guards TypeScript and handles missing products safely
  if (!rawProduct) {
    notFound();
  }

  // Deep clone to strip non-serializable Firestore Timestamps
  const product = JSON.parse(JSON.stringify(rawProduct));

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header Bar */}
      <div className="mb-6">
        <Link
          href="/admin-dashboard/products-management"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Product Catalog</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Edit Product: {product.productName}
        </h1>
        <p className="text-xs text-slate-500">
          Update existing product pricing, descriptions, images, or publishing status.
        </p>
      </div>

      {/* Form Container */}
      <EditProductForm
        id={product.id}
        productName={product.productName}
        productCategory={product.productCategory}
        price={product.price}
        stockQty={product.stockQty}
        description={product.description}
        images={product.images || []}
        safetyStock={product.safetyStock ?? 0}
        estimatedTarget={product.estimatedTarget ?? 0}
        leadTime={product.leadTime ?? 0}
        criticalLevel={product.criticalLevel ?? 0}
        productStatus={product.productStatus}
        stockStatus={product.stockStatus}
      />
    </div>
  );
}