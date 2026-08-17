"use server";

import { auth, firestore } from "@/firebase/server";
import { FieldValue } from "firebase-admin/firestore";

export const addToCart = async (productId: string, authToken: string) => {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);

    if (!verifiedToken) {
      return { error: true, message: "Unauthorized: Invalid or expired token" };
    }

    const productDoc = await firestore.collection("products").doc(productId).get();
    
    if (!productDoc.exists) {
      return { error: true, message: "Product not found" };
    }
    
    const productData = productDoc.data();
    const availableStock = typeof productData?.stockQty === "number" ? productData.stockQty : Infinity;
    const cartRef = firestore.collection("shopcart").doc(verifiedToken.uid);
    const cartSnap = await cartRef.get();
    const currentCartQty = cartSnap.exists ? (cartSnap.data()?.[productId] ?? 0) : 0;

    if (currentCartQty + 1 > availableStock) {
      return { 
        error: true, 
        message: `Cannot add more. Only ${availableStock} item(s) available in stock.` 
      };
    }

    await cartRef.set(
      {
        [productId]: FieldValue.increment(1),
      },
      { merge: true }
    );

    return { success: true };
  } catch (error: any) {
    console.error("addToCart Firestore Error:", error);
    return { error: true, message: error?.message || "Failed to add to cart" };
  }
};

export const decrementFromCart = async (productId: string, authToken: string) => {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);

    if (!verifiedToken) {
      return { error: true, message: "Unauthorized" };
    }

    const docRef = firestore.collection("shopcart").doc(verifiedToken.uid);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return { success: true };
    }

    const currentQuantity = docSnap.data()?.[productId] ?? 0;

    if (currentQuantity <= 1) {
      await docRef.update({
        [productId]: FieldValue.delete(),
      });
    } else {
      await docRef.update({
        [productId]: FieldValue.increment(-1),
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error("decrementFromCart Error:", error);
    return { error: true, message: error?.message || "Failed to decrement cart" };
  }
};

export const removeFromCart = async (productId: string, authToken: string) => {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);

    if (!verifiedToken) {
      return { error: true, message: "Unauthorized" };
    }

    const docRef = firestore.collection("shopcart").doc(verifiedToken.uid);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      await docRef.update({
        [productId]: FieldValue.delete(),
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error("removeFromCart Error:", error);
    return { error: true, message: error?.message || "Failed to remove item" };
  }
};