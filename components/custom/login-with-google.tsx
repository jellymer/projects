"use client";

import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { useAuth } from "@/context/auth";

export default function LoginWithGoogleButton(){

    const router = useRouter();
    const auth = useAuth();

    return(
        <Button onClick={ async ()=>{
            try{
                await auth?.loginWithGoogle();
                router.refresh();
            }catch(e){}
        }} className="w-full" variant="outline">
            Continue with Google
        </Button>
    )
}