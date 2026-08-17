"use server" 

import { auth, firestore } from "@/firebase/server";
import { cookies } from "next/headers";
import { FieldValue } from "firebase-admin/firestore";

export const removeToken = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("firebaseAuthToken");
  cookieStore.delete("firebaseAuthRefreshToken");
}

export const setToken = async ({
  token,
  refreshToken 
}: {
  token: string;
  refreshToken: string;
}) => {
  try {
    const verifiedToken = await auth.verifyIdToken(token);
    if (!verifiedToken) {
      return;
    }
    
    const uid = verifiedToken.uid;
    const userRecord = await auth.getUser(uid);

    if (
      process.env.ADMIN_EMAIL === userRecord.email && 
      !userRecord.customClaims?.admin
    ) {
      await auth.setCustomUserClaims(uid, {
        admin: true,
      });
    }

    const userDocRef = firestore.collection("userInfo").doc(uid);
    const docSnapshot = await userDocRef.get();

    if (!docSnapshot.exists) {
      await userDocRef.set({
        uid: uid,
        name: userRecord.displayName || userRecord.email?.split("@")[0] || "User",
        email: userRecord.email || "",
        address1: "",
        address2: "",
        city: "",
        postCode: "",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const cookieStore = await cookies();
    cookieStore.set("firebaseAuthToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    cookieStore.set("firebaseAuthRefreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

  } catch (e: any) {
    console.error("Error setting auth tokens or syncing userInfo:", e);
    if (e?.code === "auth/id-token-expired") {
      await removeToken();
    }
  }
};