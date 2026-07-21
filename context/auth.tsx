"use client"
import { auth } from "@/firebase/client";
import { ParsedToken, signInWithEmailAndPassword, User} from "firebase/auth";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth"
import { createContext, useContext, useEffect, useState } from "react";
import { removeToken, setToken } from "./actions"

type AuthContexType = {
    currentUser: User | null;
    logout: () =>Promise<void>;
    loginWithGoogle: ()=>Promise<void>;
    customClaims: ParsedToken | null;
    loginWithEmail: (email: string, password:string) => Promise<void>;
}

const AuthContex = createContext<AuthContexType | null>(null);

export const AuthProvider = ({children}:{
    children: React.ReactNode
}) =>{
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [customClaims, setCustomClaims] = useState<ParsedToken | null>(null)

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged( async (user) => {
            setCurrentUser(user ?? null);
            
            if(user){
                const tokenResult = await user.getIdTokenResult();
                const token = tokenResult.token;
                const refreshToken = user.refreshToken;
                const claims = tokenResult.claims;
                setCustomClaims(claims ?? null);
                if(token && refreshToken){
                    await setToken({
                        token,
                        refreshToken
                    });
                }
            }else{
                await removeToken();
            }
        });

        return ()=> unsubscribe();
    }, []);

    const logout = async() => {
        await auth.signOut();
    };

    const loginWithEmail = async (email:string, password:string) =>{

        await signInWithEmailAndPassword(auth, email, password);
    }

    const loginWithGoogle = async() =>{
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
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

//const auth = useAuth();
//auth.currentUser;