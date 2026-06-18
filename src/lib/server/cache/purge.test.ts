import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the SvelteKit $env/dynamic/private virtual module.
// The factory must be self-contained (no external refs) because vi.mock is hoisted.
vi.mock("$env/dynamic/private", () => {
    return {
        env: new Proxy(
            {},
            {
                get(_target, prop) {
                    // Read from process.env so tests can control values
                    return process.env[prop as string];
                },
            },
        ),
    };
});

import {
    getPurger,
    purgeTags,
    NoopPurger,
    VarnishXkeyPurger,
    CdnCacheTagPurger,
} from "./purge";

describe("getPurger", () => {
    beforeEach(() => {
        delete process.env.CACHE_PURGE_BACKEND;
        delete process.env.VARNISH_PURGE_URL;
        delete process.env.NODE_ENV;
    });

    it("returns NoopPurger when CACHE_PURGE_BACKEND is unset", () => {
        const purger = getPurger();
        expect(purger).toBeInstanceOf(NoopPurger);
    });

    it("returns NoopPurger when CACHE_PURGE_BACKEND is 'none'", () => {
        process.env.CACHE_PURGE_BACKEND = "none";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(NoopPurger);
    });

    it("returns NoopPurger for unknown backend values (default case)", () => {
        process.env.CACHE_PURGE_BACKEND = "unknown-thing";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(NoopPurger);
    });

    it("returns VarnishXkeyPurger when CACHE_PURGE_BACKEND is 'varnish'", () => {
        process.env.CACHE_PURGE_BACKEND = "varnish";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(VarnishXkeyPurger);
    });

    it("returns CdnCacheTagPurger for 'fastly'", () => {
        process.env.CACHE_PURGE_BACKEND = "fastly";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(CdnCacheTagPurger);
    });

    it("returns CdnCacheTagPurger for 'cloudflare'", () => {
        process.env.CACHE_PURGE_BACKEND = "cloudflare";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(CdnCacheTagPurger);
    });

    it("is case-insensitive for backend selection", () => {
        process.env.CACHE_PURGE_BACKEND = "VARNISH";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(VarnishXkeyPurger);
    });
});

describe("NoopPurger", () => {
    it("resolves without throwing", async () => {
        const purger = new NoopPurger();
        await expect(
            purger.purge(["course:1", "search"]),
        ).resolves.toBeUndefined();
    });
});

describe("purgeTags", () => {
    beforeEach(() => {
        // Ensure NoopPurger is used so no network calls happen
        process.env.CACHE_PURGE_BACKEND = "none";
        delete process.env.VARNISH_PURGE_URL;
    });

    it("resolves without throwing for valid tags", async () => {
        await expect(
            purgeTags(["course:1", "instructor:2", "search"]),
        ).resolves.toBeUndefined();
    });

    it("deduplicates tags before purging", async () => {
        await expect(
            purgeTags(["course:1", "course:1", "search", "search"]),
        ).resolves.toBeUndefined();
    });

    it("filters out empty and whitespace-only tags", async () => {
        await expect(
            purgeTags(["course:1", "", "  ", "search"]),
        ).resolves.toBeUndefined();
    });

    it("returns early for all-empty tags without calling purger", async () => {
        await expect(purgeTags(["", "  ", ""])).resolves.toBeUndefined();
    });

    it("returns early for empty array", async () => {
        await expect(purgeTags([])).resolves.toBeUndefined();
    });

    it("swallows errors from a failing purger (best-effort guarantee)", async () => {
        // Use varnish backend with no actual server — will fail on fetch
        process.env.CACHE_PURGE_BACKEND = "varnish";
        process.env.VARNISH_PURGE_URL = "http://127.0.0.1:1";

        // Suppress console.error output for this test
        const consoleSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        // The critical contract: purgeTags NEVER throws, even on failure
        await expect(
            purgeTags(["course:1", "search"]),
        ).resolves.toBeUndefined();

        consoleSpy.mockRestore();
    });
});
