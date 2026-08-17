"use client";

import { logEvent } from "firebase/analytics";
import { analytics } from "@/firebase/client";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

interface TrackProductClickProps {
  product: {
    id: string;
    productName: string;
    productCategory?: string;
    price?: number;
  };
}

export default function TrackProductClick({ product }: TrackProductClickProps) {
  const handleClick = () => {
    if (analytics) {
      logEvent(analytics, "select_item", {
        item_list_id: "product_catalog",
        item_list_name: "Catalog Grid",
        items: [
          {
            item_id: product.id,
            item_name: product.productName,
            item_category: product.productCategory || "General",
            price: product.price || 0,
          },
        ],
      });
    }
  };

  return (
    <Link 
      href={`/product/${product.id}`}
      onClick={handleClick}
      className={buttonVariants({ variant: "default", className: "w-full" })}
    >
      View Product
    </Link>
  );
}