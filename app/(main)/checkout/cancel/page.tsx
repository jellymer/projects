"use client";

import { XCircle } from "lucide-react";
import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <div className="container mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
        <XCircle className="h-10 w-10" />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        Payment Cancelled
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Your payment session was cancelled. No charges were made, and you can try again whenever you're ready.
      </p>

      <div className="mt-8">
        <Link
          href="/checkout"
          className="inline-block w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
        >
          Return to Checkout
        </Link>
      </div>
    </div>
  );
}