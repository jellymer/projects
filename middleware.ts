import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { decodeJwt } from "jose";

export async function middleware(request: NextRequest){
    console.log("Proxy:", request.url);
    
    const {pathname} = request.nextUrl;
    
    if(pathname.startsWith("/api/paymongo/webhook")){
        return NextResponse.next();
    }

    if(request.method === "POST"){
        return NextResponse.next();
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("firebaseAuthToken")?.value;
    
    if(!token && (pathname.startsWith("/login") || 
                pathname.startsWith("/register") ||
                pathname.startsWith("/store/products-display") ||
                pathname.startsWith("/forgot-password"))){
        return NextResponse.next();
    };

    if(token && (pathname.startsWith("/login") || 
                pathname.startsWith("/register") ||
                pathname.startsWith("/forgot-password"))){
        return NextResponse.redirect(new URL("/", request.url));
    };


    if(!token){
        return NextResponse.redirect(new URL("/", request.url));
    };
    
    const decodedToken = decodeJwt(token);

    if (decodedToken.exp && (decodedToken.exp - 300) * 1000 < Date.now()){
        return NextResponse
        .redirect(new URL(`/api/refresh-token?redirect=${encodeURIComponent(pathname)}` ,
        request.url
        ))
    };

    if(!decodedToken.admin && pathname.startsWith("/admin-dashboard")){
        return NextResponse.redirect(new URL("/", request.url));
    };

    if(decodedToken.admin && (pathname.startsWith("/account/shop-cart") || pathname.startsWith("/checkout"))){
        return NextResponse.redirect(new URL("/", request.url));
    };

    return NextResponse.next();
}

export const config ={
    matcher: [
        "/admin-dashboard", 
        "/admin-dashboard/:path*", 
        "/login", 
        "/register", 
        "/account", 
        "/account/:path*", 
        "/checkout", 
        "/checkout/:path*",
        "/store/products-display", 
        "/forgot-password"
    ],
};