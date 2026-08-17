import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (request: NextRequest) => {
    const path = request.nextUrl.searchParams.get("redirect");

    if (!path) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("firebaseAuthRefreshToken")?.value;

    if (!refreshToken) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    try {
        const response = await fetch(`https://securetoken.googleapis.com/v1/token?key=AIzaSyDYrMlyrfS8IZM4LXrepcAg4nLrFOLY_MI`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                grant_type: "refresh_token",
                refresh_token: refreshToken,
            }),
        });

        const json = await response.json();

        if (!response.ok || !json.id_token) {
            console.error("Token refresh failed from Google:", json);
            return NextResponse.redirect(new URL("/", request.url));
        }

        cookieStore.set("firebaseAuthToken", json.id_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            sameSite: "lax",
            maxAge: 60 * 60, //1hr
        });

        if (json.refresh_token) {
            cookieStore.set("firebaseAuthRefreshToken", json.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                path: "/",
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 30, //30D
            });
        }

        return NextResponse.redirect(new URL(path, request.url));
    } catch (e) {
        console.error("Failed to Refresh Token exception:", e);
        return NextResponse.redirect(new URL("/", request.url));
    }
};