"use client"

import { auth } from "@/firebase/client";
import { 
  ParsedToken, 
  signInWithEmailAndPassword, 
  User, 
  UserCredential, 
  onIdTokenChanged, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { removeToken, setToken } from "./actions";

type AuthContexType = {
  currentUser: User | null;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<UserCredential | null>;
  customClaims: ParsedToken | null;
  loginWithEmail: (email: string, password: string) => Promise<UserCredential>;
}

const AuthContex = createContext<AuthContexType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [customClaims, setCustomClaims] = useState<ParsedToken | null>(null);

  useEffect(() => { const unsubscribe = onIdTokenChanged(auth, async (user) => {
      setCurrentUser(user ?? null);
      
      if (user) {
        try {
          const token = await user.getIdToken();
          const tokenResult = await user.getIdTokenResult();
          const refreshToken = user.refreshToken;
          const claims = tokenResult.claims;

          setCustomClaims(claims ?? null);

          if (token && refreshToken) {
            await setToken({
              token,
              refreshToken
            });
          }
        } catch (error) {
          console.error("Failed to refresh token:", error);
        }
      } else {
        setCustomClaims(null);
        await removeToken();
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await auth.signOut();
  };

  const loginWithEmail = async (email: string, password: string): Promise<UserCredential> => {
    return await signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async (): Promise<UserCredential | null> => {
    try {
      const provider = new GoogleAuthProvider();
      return await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (
        error?.code === "auth/popup-closed-by-user" || 
        error?.code === "auth/cancelled-popup-request"
      ) {
        console.log("User closed the Google sign-in popup.");
        return null;
      }
      throw error;
    }
  };

  return (
    <AuthContex.Provider value={{
      currentUser, 
      logout, 
      loginWithGoogle,
      customClaims,
      loginWithEmail,
    }}>
      {children}
    </AuthContex.Provider>
  );
}

export const useAuth = () => useContext(AuthContex);