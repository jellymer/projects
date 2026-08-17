"use server"

import { auth, firestore } from "@/firebase/server";
import { FieldValue } from "firebase-admin/firestore";

export const syncGoogleUser = async (authToken: string) => {
  try {
    const verifiedToken = await auth.verifyIdToken(authToken);

    if (!verifiedToken) {
      console.error("[syncGoogleUser] Invalid Token");
      return { error: true, message: "Unauthorized token" };
    }

    const uid = verifiedToken.uid;
    console.log("[syncGoogleUser] Syncing UID:", uid);

    const userDocRef = firestore.collection("userInfo").doc(uid);
    const docSnapshot = await userDocRef.get();

    if (docSnapshot.exists) {
      console.log("[syncGoogleUser] User profile already exists in userInfo");
      return { error: false, message: "User profile already exists" };
    }

    const newUserData = {
      uid: uid,
      name: verifiedToken.name || verifiedToken.email?.split("@")[0] || "Google User",
      email: verifiedToken.email || "",
      address1: "",
      address2: "",
      city: "",
      postCode: "",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await userDocRef.set(newUserData, { merge: true });
    console.log("[syncGoogleUser] Successfully created userInfo document for:", uid);

    return { error: false, message: "Google user synced successfully" };
  } catch (error: any) {
    console.error("[syncGoogleUser] Server Error:", error);
    return { error: true, message: error.message || "Failed to sync Google user" };
  }
};