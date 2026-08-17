"use client"

import { useAuth } from "@/context/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { User, ShieldCheck, ShoppingCart, LogOut, LogIn, UserPlus, Receipt } from "lucide-react";

export default function AuthButtons() {
  const router = useRouter();
  const auth = useAuth();

  const isAdmin = !!auth?.customClaims?.admin;

  return (
    <div className="flex items-center">
      {!!auth?.currentUser && (
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none ring-offset-background transition-transform duration-150 hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <Avatar className="h-10 w-10 border-2 border-white/30 shadow-md transition-colors hover:border-white">
              {!!auth.currentUser.photoURL && (
                <AvatarImage
                  src={auth.currentUser.photoURL}
                  alt={`${auth.currentUser.displayName || "User"} avatar`}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-sky-100 font-bold text-sky-950 text-xs">
                {(auth.currentUser.displayName || auth.currentUser.email)?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56 p-1.5 shadow-2xl rounded-xl border border-border/50">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal px-2.5 py-2">
                <div className="flex flex-col space-y-0.5">
                  <p className="font-semibold text-sm leading-none text-foreground truncate">
                    {auth.currentUser.displayName || "User"}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground truncate">
                    {auth.currentUser.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              
              <DropdownMenuSeparator className="my-1" />

              {isAdmin ? (
                <DropdownMenuItem 
                  className="cursor-pointer rounded-lg px-2.5 py-2 font-medium text-sky-600 dark:text-sky-400 focus:bg-sky-50 dark:focus:bg-sky-950/50 flex items-center gap-2.5"
                  onClick={() => router.push("/admin-dashboard")}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </DropdownMenuItem>
              ) : (
                <>
                  <DropdownMenuItem 
                    className="cursor-pointer rounded-lg px-2.5 py-2 flex items-center gap-2.5"
                    onClick={() => router.push("/account/profile")}
                  >
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>My Account</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem 
                    className="cursor-pointer rounded-lg px-2.5 py-2 flex items-center gap-2.5"
                    onClick={() => router.push("/shop-cart")}
                  >
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    <span>My Cart</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem 
                    className="cursor-pointer rounded-lg px-2.5 py-2 flex items-center gap-2.5"
                    onClick={() => router.push("/account/transaction-records")}
                  >
                    <Receipt className="h-4 w-4 text-muted-foreground" />
                    <span>Transaction Records</span>
                  </DropdownMenuItem>
                </>
              )}

              <DropdownMenuSeparator className="my-1" />

              <DropdownMenuItem
                className="cursor-pointer rounded-lg px-2.5 py-2 text-destructive focus:bg-destructive/10 focus:text-destructive flex items-center gap-2.5"
                onClick={async () => {
                  await auth.logout();
                  router.refresh();
                }}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {!auth?.currentUser && (
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-white/90 hover:text-white hover:bg-white/10 transition-all duration-200"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Login</span>
          </Link>

          <span className="h-4 w-px bg-white/20" />

          <Link
            href="/register"
            className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 transition-all duration-200 shadow-xs"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Sign up</span>
          </Link>
        </div>
      )}
    </div>
  );
}