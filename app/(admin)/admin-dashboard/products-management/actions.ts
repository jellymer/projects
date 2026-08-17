"use server"
import { auth, firestore } from "@/firebase/server";
import {z} from "zod";

export const saveProductImages = async ({productId, images}:{
    productId: string;
    images: string[];
}, authToken: string) =>{

    const verifiedToken = await auth.verifyIdToken(authToken);

    if(!verifiedToken.admin){
        return {
            error: true,
            message: "Unauthorized",
        };
    }

    const schema = z.object({
        productId: z.string(),
        images: z.array(z.string()),
    })

    const validation = schema.safeParse({productId, images});
    if(!validation.success){
        return{
            error: true,
            message: validation.error.issues[0]?.message ?? "An error occurred",
        }
    }

    await firestore.collection("products").doc(productId).update({
        images,
    });
}