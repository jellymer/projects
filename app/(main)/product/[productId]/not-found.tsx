import Link from "next/link";
import { PackageX, ArrowLeft, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ProductNotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-border/60 shadow-lg text-center">
        <CardContent className="pt-10 pb-8 px-6 flex flex-col items-center">
          <div className="h-16 w-16 rounded-full bg-muted/50 border flex items-center justify-center mb-4 text-muted-foreground">
            <PackageX className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Product Not Found
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-xs">
            The product you are looking for doesn&apos;t exist, has been removed, or is currently unavailable.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
            <Link
              href="/"
              className={buttonVariants({
                variant: "outline",
                className: "w-full gap-2",
              })}
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back Home
            </Link>

            <Link
              href="/catalog"
              className={buttonVariants({
                variant: "default",
                className: "w-full gap-2",
              })}
            >
              <Store className="h-4 w-4" />
              Browse Catalog
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}