import { auth, firestore } from "@/firebase/server";
import { cookies } from "next/headers";
import "server-only";

export const getUserAddedCart = async (): Promise<Record<string, number>> => {
  try {
    const cookiesStore = await cookies();
    const token = cookiesStore.get("firebaseAuthToken")?.value;
    if (!token) {
      return {};
    }

    const verifiedToken = await auth.verifyIdToken(token);
    if (!verifiedToken?.uid) {
      return {};
    }

    const cartSnapshot = await firestore
      .collection("shopcart")
      .doc(verifiedToken.uid)
      .get();

    if (!cartSnapshot.exists) {
      return {};
    }

    const cartData = cartSnapshot.data() as Record<string, number>;
    return cartData || {};
  } catch (error) {
    console.error("getUserAddedCart error:", error);
    return {};
  }
};