"use server";

import { auth, firestore } from "@/firebase/server";

const NO_IMAGE_PLACEHOLDER = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;

export async function getCartWithProducts(authToken: string) {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) return { error: true, items: [] };

    const cartDoc = await firestore
      .collection("shopcart")
      .doc(verifiedToken.uid)
      .get();

    if (!cartDoc.exists) return { success: true, items: [] };

    const cartData = cartDoc.data() as Record<string, number>;
    const productIds = Object.keys(cartData);

    if (productIds.length === 0) return { success: true, items: [] };

    const productsSnap = await firestore
      .collection("products")
      .where("__name__", "in", productIds)
      .get();

    const items = productsSnap.docs.map((doc) => {
      const data = doc.data();
      const rawImage = data?.images?.[0];
      
      const imageUrl = rawImage
        ? `https://firebasestorage.googleapis.com/v0/b/fire-homes-course.appspot.com/o/${encodeURIComponent(rawImage)}?alt=media`
        : NO_IMAGE_PLACEHOLDER;

      const stockQty = data.stockQty ?? Infinity;
      const quantity = cartData[doc.id] || 1;

      return {
        id: doc.id,
        name: data.productName || "Unnamed Product",
        price: data.price || 0,
        stockQty,
        quantity,
        image: imageUrl,
        isOutOfStock: stockQty === 0,
        exceedsStock: quantity > stockQty,
      };
    });

    return { success: true, items };
  } catch (error) {
    console.error("Error fetching cart items:", error);
    return { error: true, items: [] };
  }
}

export async function clearCart(authToken: string) {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);
    if (!verifiedToken) {
      return { error: true, message: "Unauthorized" };
    }

    const docRef = firestore.collection("shopcart").doc(verifiedToken.uid);
    await docRef.delete();

    return { success: true };
  } catch (error: any) {
    console.error("clearCart Error:", error);
    return { error: true, message: error?.message || "Failed to clear cart" };
  }
}