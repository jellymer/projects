import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewProductForm from "./new-product-form";

export default async function NewProductPage() {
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
          Create New Product
        </h1>
        <p className="text-xs text-slate-500">
          Add a new item to your store catalog, set inventory quantities, and upload product photos.
        </p>
      </div>

      {/* Form Container */}
      <NewProductForm />
    </div>
  );
}