"use client"
import { useAuth } from "@/context/auth"
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useRouter } from "next/navigation";

export default function AuthButtons(){
    const router = useRouter();
    const auth = useAuth();

    return (
        <div>
            {!!auth?.currentUser &&
            <DropdownMenu>
                <DropdownMenuTrigger>
                    <Avatar>
                        {!!auth.currentUser.photoURL && (
                            <AvatarImage src={auth.currentUser.photoURL} alt={`${auth.currentUser.displayName} avatar`}
                            width={70}
                            height={70}
                            />
                        )}
                        <AvatarFallback className="text-sky-950">
                            {(auth.currentUser.displayName || auth.currentUser.email)?.[0]}
                        </AvatarFallback>
                    </Avatar>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-50">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            <div>{auth.currentUser.displayName}</div>
                            <div className="font-normal text-xs">{auth.currentUser.email}</div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator/>
                        <DropdownMenuItem>
                            <Link href="/account">My Account</Link>
                        </DropdownMenuItem>

                        {!!auth.customClaims?.admin && (
                            <DropdownMenuItem>
                                <Link href="/admin-dashboard">Admin Dashboard</Link>
                            </DropdownMenuItem>
                        )}

                        {!auth.customClaims?.admin && (
                            <DropdownMenuItem>
                                <Link href="/account/my-favourites">My Cart</Link>
                            </DropdownMenuItem>
                        )}

                        <DropdownMenuItem onClick={ async ()=>{
                            await auth.logout();
                            router.refresh();
                        }}>
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            }
            {!auth?.currentUser &&
            <> 
                <div className="flex gap-2 items-center">
                    <Link href="/login" className="uppercase tracking-widest hover:underline">Login</Link>
                    <div className="h-8 w-0.5 bg-white/50"/>
                    <Link href="/register" className="uppercase tracking-widest hover:underline">Sign up</Link>
                </div>
            </>
            }
        </div>
    )
}