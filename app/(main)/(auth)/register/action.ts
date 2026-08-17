"use server"
import { auth, firestore, } from "@/firebase/server";
import { registerUserSchema } from "@/validation/registerUser";
import { FieldValue } from "firebase-admin/firestore";
import { UserRecord } from "firebase-admin/auth";
import { UserInfo } from "@/types/userInfo";

export const registerUser = async (data: {
    name:string;
    email:string;
    password:string;
    passwordConfirm:string;
}) =>{
    const validation = registerUserSchema.safeParse(data);

    if(!validation.success){
        return{
            error:true,
            message: validation.error.issues[0]?.message ?? "An error occured"
        }
    }
    try{
        const userRecord: UserRecord = await auth.createUser({
            displayName: data.name,
            email: data.email,
            password: data.password,
        });

        const userData: Omit<UserInfo, "createdAt" | "updatedAt"> & {
            createdAt: FieldValue;
            updatedAt: FieldValue;
        } = {
            uid: userRecord.uid,
            name: data.name,
            email: data.email,
            address1: "",
            address2: "",
            city: "",
            postCode: "",
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        };

    await firestore
      .collection("userInfo")
      .doc(userRecord.uid)
      .set(userData);

    return {
      error: false,
      message: "User registered successfully",
    };

    }catch(e : any){
        return {
            error: true,
            message: e.message ?? "Could not Create User",
        }
    }
}