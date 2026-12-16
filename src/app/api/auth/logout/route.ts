import { NextResponse } from "next/server";

export async function POST(): Promise<NextResponse> {
    const response = NextResponse.json(
        { success: true, message: "Logged out successfully" },
        { headers: { "Cache-Control": "no-store" } },
    );

    for (const name of ["accessToken", "refreshToken"]) {
        response.cookies.set(name, "", {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            path: "/",
            maxAge: 0,
            expires: new Date(0),
        });
    }

    return response;
}
