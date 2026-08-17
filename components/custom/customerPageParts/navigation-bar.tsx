"use client"

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { ShoppingCartDrawer } from "@/app/(main)/shop-cart/shop-cart-form";
import AuthButtons from "../authentication/auth-buttons";

export function NavigationBar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-sky-800 text-white shadow-md">
      <div className="container mx-auto flex h-20 items-center justify-between gap-4 px-4 sm:px-6">
        
        <Link 
          href="/" 
          className="group flex items-center gap-3.5 transition-opacity hover:opacity-95 cursor-pointer"
        >
          <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-black/10 transition-transform duration-200 group-hover:scale-105 pointer-events-none">
            <Image 
              src="/defaultImages/NiQLogo.jpg" 
              alt="Ni-Q Cleaning Solutions Logo" 
              width={44}
              height={44}
              priority
              className="h-full w-full rounded-lg object-cover" 
            />
          </div>

          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-white leading-none">
              Ni-Q<span className="text-sky-300">.</span>
            </span>
            <span className="mt-1 text-[11px] font-bold uppercase tracking-widest text-sky-100">
              Cleaning Solutions
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6">
          <ul className="flex items-center gap-3 sm:gap-5">
            <li>
              <Link 
                href="/catalog" 
                className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-white/10 transition-all duration-200"
              >
                <ShoppingBag className="h-4 w-4 text-sky-200" />
                <span>Shop</span>
              </Link>
            </li>

            <li className="flex items-center">
              <ShoppingCartDrawer />
            </li>

            <li className="flex items-center">
              <AuthButtons />
            </li>
          </ul>
        </div>

      </div>

      <div className="h-1 w-full bg-linear-to-r from-sky-400 via-cyan-300 to-sky-500 shadow-sm" />
    </header>
  );
}