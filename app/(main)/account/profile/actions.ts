"use server";

import { auth, firestore } from "@/firebase/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export const deleteUserCart = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("firebaseAuthToken")?.value;

  if (!token) return;

  try {
    const decodedToken = await auth.verifyIdToken(token);
    await firestore.collection("cart").doc(decodedToken.uid).delete();
  } catch (e) {}
};

export async function updateUserProfile(
  uid: string,
  data: {
    name: string;
    contactNo?: string;
    address1?: string;
    address2?: string;
    city: string;
    postCode: string;
  }
) {
  try {
    await firestore.collection("userInfo").doc(uid).set(
      {
        name: data.name,
        contactNo: data.contactNo || "",
        address1: data.address1 || "",
        address2: data.address2 || "",
        city: data.city,
        postCode: data.postCode,
        updatedAt: new Date(),
      },
      { merge: true }
    );

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getUserProfile(uid: string) {
  try {
    const docSnap = await firestore.collection("userInfo").doc(uid).get();
    
    if (docSnap.exists) {
      const rawData = docSnap.data();

      if (!rawData) return { success: true, data: null };

      const data = {
        ...rawData,
        createdAt: rawData.createdAt?.toDate ? rawData.createdAt.toDate().toISOString() : null,
        updatedAt: rawData.updatedAt?.toDate ? rawData.updatedAt.toDate().toISOString() : null,
      };

      return { success: true, data };
    }

    return { success: true, data: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}