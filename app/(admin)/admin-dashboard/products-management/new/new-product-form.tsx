"use client";

import ProductForm from "@/components/custom/adminDashboardParts/product-form";
import { useAuth } from "@/context/auth";
import { productSchema } from "@/validation/productSchema";
import { PlusCircle } from "lucide-react";
import { z } from "zod";
import { createProduct } from "./action";
import { saveProductImages } from "../actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/firebase/client";

export default function NewProductForm() {
  const auth = useAuth();
  const router = useRouter();

 const handleSubmit = async (data: z.infer<typeof productSchema>) => {
    const token = await auth?.currentUser?.getIdToken();

    if (!token) {
      toast.error("Authentication required");
      return;
    }

    const { images, ...rest } = data;
    console.log("1. Raw images received from form:", images);

    // 1. Create the product document first so we have a product ID
    const response = await createProduct(rest, token);
    console.log("2. Create product response:", response);

    if (!!response.error || !response.productId) {
      toast.error("Error!", {
        description: response.error,
      });
      return;
    }

    try {
      const uploadPromises = (images || []).map(async (image, index) => {
        if (!image.file) {
          console.log("Image has no file, skipping upload, keeping URL:", image.url);
          return image.url;
        }

        console.log(`3. Uploading file ${index}:`, image.file.name);
        const path = `products/${response.productId}/${Date.now()}-${index}-${image.file.name}`;
        const storageRef = ref(storage, path);
        
        await uploadBytes(storageRef, image.file);
        const downloadURL = await getDownloadURL(storageRef);
        console.log("4. Successfully got download URL:", downloadURL);
        
        return downloadURL;
      });

      const publicImageUrls = await Promise.all(uploadPromises);
      console.log("5. All public image URLs to save:", publicImageUrls);

      if (publicImageUrls.length > 0) {
        await saveProductImages({ productId: response.productId, images: publicImageUrls }, token);
        console.log("6. Saved product images to Firestore successfully!");
      } else {
        console.log("Warning: publicImageUrls is empty!");
      }

      toast.success("Success!", {
        description: "Product successfully created",
      });

      router.push("/admin-dashboard/products-management");
    } catch (error) {
      console.error("Error uploading product images:", error);
      toast.error("Error uploading images to storage");
    }
  };
  
  return (
    <ProductForm
      handleSubmit={handleSubmit}
      submitButtonLabel={
        <>
          <PlusCircle className="h-4 w-4" />
          <span>Create Product</span>
        </>
      }
    />
  );
}