import { test, expect } from "@playwright/test";

test.describe("Donut-hole cache headers", () => {
    test("course page has public Cache-Control + Cache-Tag + xkey headers", async ({
        request,
    }) => {
        // Fetch the course page as a raw HTTP request to inspect headers
        const response = await request.get("/CS/2100");
        expect(response.status()).toBe(200);

        const cacheControl = response.headers()["cache-control"];
        expect(cacheControl).toContain("public");
        expect(cacheControl).toContain("s-maxage=");

        // Cache-Tag header (CDN purge tags)
        const cacheTag = response.headers()["cache-tag"];
        expect(cacheTag).toBeDefined();
        expect(cacheTag!.length).toBeGreaterThan(0);

        // xkey header (Varnish xkey vmod)
        const xkey = response.headers()["xkey"];
        expect(xkey).toBeDefined();
        expect(xkey!.length).toBeGreaterThan(0);
    });

    test("course page renders anonymously (no logged-in state visible)", async ({
        page,
    }) => {
        await page.goto("/CS/2100");

        // The page should show a "Sign in" or "Log in" link in the header
        // (indicating anonymous state)
        const header = page.locator("header");
        await expect(
            header.getByRole("link", { name: /sign in|log in/i }),
        ).toBeVisible();
    });

    test("/api/me returns anonymous JSON when unauthenticated", async ({
        request,
    }) => {
        const response = await request.get("/api/me");
        expect(response.status()).toBe(200);

        // Check private, no-store header
        const cacheControl = response.headers()["cache-control"];
        expect(cacheControl).toContain("private");
        expect(cacheControl).toContain("no-store");

        // Check body is anonymous
        const body = await response.json();
        expect(body.isAuthenticated).toBe(false);
        expect(body.user).toBeNull();
        expect(body.votes).toEqual({});
        expect(body.ownedReviewIds).toEqual([]);
    });

    test("browse page also has public cache headers", async ({ request }) => {
        const response = await request.get("/browse");
        expect(response.status()).toBe(200);

        const cacheControl = response.headers()["cache-control"];
        expect(cacheControl).toContain("public");
        expect(cacheControl).toContain("s-maxage=");
    });
});
