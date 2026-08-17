"use client"

import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BackButton(){
    const router = useRouter();
    return(
        <Button 
            variant="ghost" 
            size="sm"
            onClick={() => router.back()}
            className="gap-2 px-0 text-muted-foreground hover:text-foreground transition-colors"
        >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Back</span>
        </Button>
    )
}