"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth";
import { clearCart } from "../actions";
import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const auth = useAuth();
  const [cleared, setCleared] = React.useState(false);

  React.useEffect(() => {
    const handleClearCart = async () => {
      const user = auth?.currentUser;
      if (user && !cleared) {
        try {
          const token = await user.getIdToken(true);
          await clearCart(token);
          
          setCleared(true);
          window.dispatchEvent(new Event("cart-updated"));
        } catch (err) {
          console.error("Failed to clear cart on success:", err);
        }
      }
    };

    if (auth?.currentUser) {
      handleClearCart();
    }
  }, [auth?.currentUser, cleared]);

  return (
    <div className="container mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
        <CheckCircle2 className="h-10 w-10" />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        Payment Successful!
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Thank you for your purchase. Your order ID is{" "}
        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
          #{orderId ? orderId.slice(0, 8) : "N/A"}
        </span>
      </p>

      <div className="mt-8 space-y-3">
        <Link
          href="/catalog"
          className="inline-block w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      }
    >
      <SuccessContent />
    </React.Suspense>
  );
}