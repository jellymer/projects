"use client";

import ProductForm from "@/components/custom/adminDashboardParts/product-form";
import { auth, storage } from "@/firebase/client";
import { Product } from "@/types/product";
import { productSchema } from "@/validation/productSchema";
import { Save, Archive } from "lucide-react";
import { z } from "zod";
import { updateProduct, archiveProduct } from "./actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteObject, ref, uploadBytesResumable, UploadTask } from "firebase/storage";
import { saveProductImages } from "../../actions";
import { useState } from "react";

type Props = Product;

export default function EditProductForm({
  id,
  productName,
  productCategory,
  stockQty,
  price,
  estimatedTarget,
  safetyStock,
  criticalLevel,
  leadTime,
  description,
  productStatus,
  stockStatus,
  images = [],
}: Props) {
  const router = useRouter();
  const [isArchiving, setIsArchiving] = useState(false);

  const handleSubmit = async (data: z.infer<typeof productSchema>) => {
    const token = await auth?.currentUser?.getIdToken();

    if (!token) {
      toast.error("Authentication required");
      return;
    }

    const { images: rawNewImages, ...rest } = data;
    const newImages = rawNewImages || [];

    // Ensure all fields including productStatus are sent to updateProduct
    const response = await updateProduct({ ...rest, id }, token);

    if (response?.error) {
      toast.error("Error!", {
        description: response.message,
      });
      return;
    }

    const storageTasks: (UploadTask | Promise<void>)[] = [];
    const imagestoDelete = images.filter(
      (image) => !newImages.find((newImage) => image === newImage.url)
    );

    imagestoDelete.forEach((image) => {
      storageTasks.push(deleteObject(ref(storage, image)));
    });

    const paths: string[] = [];
    newImages.forEach((image, index) => {
      if (image.file) {
        const path = `products/${id}/${Date.now()}-${index}-${image.file.name}`;
        paths.push(path);
        const storageRef = ref(storage, path);
        storageTasks.push(uploadBytesResumable(storageRef, image.file));
      } else {
        paths.push(image.url);
      }
    });

    await Promise.all(storageTasks);
    await saveProductImages({ productId: id, images: paths }, token);

    toast.success("Success!", {
      description: "Product updated successfully",
    });

    router.push("/admin-dashboard/products-management");
  };

  const handleArchive = async () => {
    if (!window.confirm("Are you sure you want to archive this product? It will be hidden from shoppers, but past order records will remain safe.")) {
      return;
    }

    setIsArchiving(true);
    try {
      const token = await auth?.currentUser?.getIdToken();
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      const res = await archiveProduct(id, token);
      if (res?.error) {
        toast.error(res.message);
      } else {
        toast.success("Product archived successfully");
        router.push("/admin-dashboard/products-management");
      }
    } catch (error) {
      toast.error("Failed to archive product");
    } finally {
      setIsArchiving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleArchive}
          disabled={isArchiving || productStatus === "Archived"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition-colors disabled:opacity-50 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/50"
        >
          <Archive className="h-4 w-4" />
          <span>{productStatus === "Archived" ? "Product Already Archived" : "Archive Product"}</span>
        </button>
      </div>

      <ProductForm
        handleSubmit={handleSubmit}
        submitButtonLabel={
          <>
            <Save className="h-4 w-4" />
            <span>Save Product Changes</span>
          </>
        }
        defaultValues={{
          productName,
          productCategory,
          stockQty,
          price,
          estimatedTarget,
          safetyStock,
          leadTime,
          description,
          criticalLevel,
          productStatus,
          stockStatus,
          images: (images || []).map((imgUrl, index) => ({
            id: `existing-${index}-${imgUrl}`,
            url: imgUrl,
          })),
        }}
      />
    </div>
  );
}