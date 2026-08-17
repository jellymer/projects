"use server"

import { auth, firestore } from "@/firebase/server";
import { Product } from "@/types/product";
import { productDataSchema } from "@/validation/productSchema";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";

export const updateProduct = async (data: Product, authToken: string) => {
    const { id, ...productData } = data;
    const verifiedToken = await auth.verifyIdToken(authToken);

    if (!verifiedToken.admin) {
        return {
            error: true,
            message: "Unauthorized",
        };
    }

    const adminId = verifiedToken.uid;
    const adminEmail = verifiedToken.email || "admin@system.local";

    const validation = productDataSchema.safeParse(productData);
    if (!validation.success) {
        return {
            error: true,
            message: validation.error.issues[0]?.message ?? "An error occured",
        };
    }

    const productRef = firestore.collection("products").doc(id);
    const productSnap = await productRef.get();

    if (!productSnap.exists) {
        return { error: true, message: "Product not found." };
    }

    const previousData = productSnap.data();
    const productName = productData.productName || previousData?.productName || "Unknown Product";

    await productRef.update({
        ...productData,
        updated: new Date(),
    });

    await firestore.collection("auditLogs").add({
        actorId: adminId,
        actorEmail: adminEmail,
        action: "product.updated",
        targetType: "product",
        targetId: id,
        timestamp: FieldValue.serverTimestamp(),
        details: {
            productName: productName,
        },
        changes: {
            before: previousData,
            after: productData,
        },
    });

    revalidatePath(`/product/${id}`, "page");
    revalidatePath(`/catalog`, "page");
    revalidatePath(`/admin-dashboard/products-management`, "page");

    return { success: true, message: "Product updated successfully." };
};

// 👇 ARCHIVE ACTION
export const archiveProduct = async (productId: string, authToken: string) => {
    try {
        const verifiedToken = await auth.verifyIdToken(authToken);
        if (!verifiedToken.admin) {
            return { error: true, message: "Unauthorized" };
        }

        const adminId = verifiedToken.uid;
        const adminEmail = verifiedToken.email || "admin@system.local";

        const productRef = firestore.collection("products").doc(productId);
        const productSnap = await productRef.get();

        if (!productSnap.exists) {
            return { error: true, message: "Product not found." };
        }

        const previousData = productSnap.data();
        const productName = previousData?.productName || "Unknown Product";

        await productRef.update({
            productStatus: "Inactive",
            stockQty: 0,
            stockStatus: "Out-of-Stock",
            updated: new Date(),
        });

        await firestore.collection("auditLogs").add({
            actorId: adminId,
            actorEmail: adminEmail,
            action: "product.archived",
            targetType: "product",
            targetId: productId,
            timestamp: FieldValue.serverTimestamp(),
            details: {
                productName: productName,
            },
            changes: {
                before: previousData,
                after: { ...previousData, productStatus: "Inactive", stockQty: 0, stockStatus: "Out-of-Stock" },
            },
        });

        revalidatePath(`/product/${productId}`, "page");
        revalidatePath(`/catalog`, "page");
        revalidatePath(`/admin-dashboard/products-management`, "page");

        return { success: true, message: "Product archived successfully." };
    } catch (error: any) {
        console.error("Archive product error:", error);
        return { error: true, message: error?.message || "Failed to archive product" };
    }
};