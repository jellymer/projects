"use client";

import { useEffect } from "react";
import { logEvent } from "firebase/analytics";
import { analytics } from "@/firebase/client";

interface TrackProductViewProps {
  product: {
    id: string;
    productName: string;
    productCategory?: string;
    price?: number;
  };
}

export default function TrackProductView({ product }: TrackProductViewProps) {
  useEffect(() => {
    if (analytics) {
      logEvent(analytics, "view_item", {
        currency: "PHP",
        value: product.price || 0,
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
  }, [product]);

  return null;
}