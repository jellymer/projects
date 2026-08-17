"use client";

import { useState } from "react";
import { ShoppingCartIcon, Loader2 } from "lucide-react";
import { addToCart, removeFromCart } from "./actions";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { logEvent } from "firebase/analytics";
import { analytics } from "@/firebase/client";

interface ToggleAddCartButtonProps {
  productId: string;
  isInCart: boolean;
  quantity?: number;
  stockQty?: number;
  productName?: string;
  price?: number;        
}

export default function ToggleAddCartButton({
  productId,
  isInCart,
  quantity = 0,
  stockQty = Infinity,
  productName = "Product",
  price = 0,
}: ToggleAddCartButtonProps) {
  const auth = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleCart = async () => {
    if (!isInCart && stockQty <= 0) {
      toast.error("Out of Stock", {
        description: "This item is currently unavailable.",
      });
      return;
    }

    if (!isInCart && quantity >= stockQty) {
      toast.error("Stock Limit Reached", {
        description: `Cannot add more. Only ${stockQty} item(s) available in stock.`,
      });
      return;
    }

    setIsLoading(true);
    try {
      const token = await auth?.currentUser?.getIdToken();

      if (!token) {
        router.push("/login");
        return;
      }

      let result;
      if (isInCart) {
        result = await removeFromCart(productId, token);
        if (result?.error) {
          toast.error("Error", { description: result.message });
        } else {
          toast.success("Cart Updated", { description: "Product removed from cart" });
        }
      } else {
        result = await addToCart(productId, token);
        if (result?.error) {
          toast.error("Stock Limit Exceeded", { description: result.message });
        } else {
          toast.success("Cart Updated", { description: "Product added to cart" });

          if (analytics) {
            logEvent(analytics, "add_to_cart", {
              currency: "PHP",
              value: price,
              items: [
                {
                  item_id: productId,
                  item_name: productName,
                  price: price,
                  quantity: 1,
                },
              ],
            });
          }
        }
      }

      if (!result?.error) {
        window.dispatchEvent(new Event("cart-updated"));
        router.refresh();
      }
    }	catch (error) {
      toast.error("Error", { description: "Failed to update cart." });
    } finally {
      setIsLoading(false);
    }
  };

  const isOutOfStock = !isInCart && stockQty <= 0;

  return (
    <button
      type="button"
      disabled={isLoading || isOutOfStock}
      onClick={handleToggleCart}
      aria-label={isInCart ? "Remove from cart" : "Add to cart"}
      className="flex items-center gap-1.5 p-2 bg-white/90 backdrop-blur-sm hover:bg-white text-zinc-800 rounded-full shadow-sm hover:shadow transition-all border border-zinc-200/60 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-zinc-600" />
      ) : (
        <>
          <ShoppingCartIcon
            className="h-4 w-4 transition-colors"
            color={isInCart ? "#db2777" : "currentColor"}
            fill={isInCart ? "#db2777" : "none"}
          />
          {isInCart && quantity > 0 && (
            <span className="text-xs font-semibold text-pink-600 pr-1">
              {quantity}
            </span>
          )}
        </>
      )}
    </button>
  );
}