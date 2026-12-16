import { describe, expect, test } from "vitest";
import { POST } from "../route";

describe("Logout", () => {
    test("expires both authentication cookies at the login cookie path", async () => {
        const response = await POST();
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ success: true });
        expect(response.headers.get("Cache-Control")).toBe("no-store");
        for (const name of ["accessToken", "refreshToken"]) {
            expect(response.cookies.get(name)).toMatchObject({
                value: "",
                path: "/",
                maxAge: 0,
                expires: new Date(0),
                httpOnly: true,
                secure: true,
                sameSite: "strict",
            });
        }
    });

    test("can be repeated without a valid or existing session", async () => {
        await POST();
        const response = await POST();
        expect(response.status).toBe(200);
        expect(response.cookies.get("accessToken")?.maxAge).toBe(0);
        expect(response.cookies.get("refreshToken")?.maxAge).toBe(0);
    });
});
