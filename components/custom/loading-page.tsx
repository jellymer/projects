"use client"

import { Loader2 } from "lucide-react";

export default function LoadingPage() {
  return (
    <div className="min-h-[60vh] w-full flex flex-col items-center justify-center gap-3">
      <div className="p-4 rounded-full bg-sky-950/5 border border-sky-950/10 dark:bg-sky-50/5 dark:border-sky-50/10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
      <p className="text-sm font-medium text-muted-foreground animate-pulse">
        Loading...
      </p>
    </div>
  );
}