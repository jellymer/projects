"use server"
import { auth, firestore } from "@/firebase/server";
import { productSchema } from "@/validation/productSchema"; // Use your combined schema
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache"; // 1. Import revalidatePath
import { z } from "zod";

export const createProduct = async (
    data: z.infer<typeof productSchema>, 
    authToken: string
) => {
    const verifiedToken = await auth.verifyIdToken(authToken);

    if (!verifiedToken.admin) {
        return {
            error: true,
            message: "Unauthorized",
        };
    }

    const adminId = verifiedToken.uid;
    const adminEmail = verifiedToken.email || "admin@system.local";

    const validation = productSchema.safeParse(data);
    if (!validation.success) {
        return {
            error: true,
            message: validation.error.issues[0]?.message ?? "An error occurred",
        };
    }

    // Extract just the URL strings from the image upload objects
    const imageUrls = data.images ? data.images.map(img => img.url) : [];

    // 1. Create the product document
    const productRef = await firestore.collection("products").add({
        productName: data.productName,
        productCategory: data.productCategory,
        price: data.price,
        stockQty: data.stockQty,
        description: data.description,
        safetyStock: data.safetyStock,
        estimatedTarget: data.estimatedTarget,
        criticalLevel: data.criticalLevel,
        leadTime: data.leadTime,
        productStatus: data.productStatus,
        stockStatus: data.stockStatus,
        images: imageUrls, // <-- Cleanly mapped array of strings saved here!
        created: new Date(),
        updated: new Date(),
    });

    // 2. Record the Audit Log for the creation
    await firestore.collection("auditLogs").add({
        actorId: adminId,
        actorEmail: adminEmail,
        action: "product.created",
        targetType: "product",
        targetId: productRef.id,
        timestamp: FieldValue.serverTimestamp(),
        details: {
            productName: data.productName,
        },
        changes: {
            initialState: data,
        },
    });

    // 3. Clear the catalog cache so the new product appears immediately
    revalidatePath("/catalog");

    return {
        productId: productRef.id,
    };
};