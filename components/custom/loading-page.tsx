"use client"
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react"

export default function LoadingPage(){
     return (
        <>
        <Skeleton className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-20 rounded-full bg-sky-950 text-white flex justify-center items-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="text-muted-foreground mt-2">Redirecting to dashboard...</p>
                </div>
                </div>
        </Skeleton>
        </>
    );
}