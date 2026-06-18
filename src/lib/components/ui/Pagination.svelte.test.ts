import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import Pagination from "./Pagination.svelte";

describe("Pagination", () => {
    const baseProps = {
        currentPage: 1,
        totalPages: 10,
        baseHref: "/courses",
        ariaLabel: "Course results pagination",
        onPageChange: vi.fn(),
    };

    it("renders nothing when totalPages is 1", async () => {
        const screen = await render(Pagination, {
            ...baseProps,
            totalPages: 1,
        });

        const nav = screen.container.querySelector("nav");
        expect(nav).toBeNull();
    });

    it("disables first/prev buttons on the first page", async () => {
        await render(Pagination, {
            ...baseProps,
            currentPage: 1,
            totalPages: 10,
        });

        const firstBtn = page.getByRole("button", { name: "Go to first page" });
        await expect.element(firstBtn).toHaveAttribute("aria-disabled", "true");

        const prevBtn = page.getByRole("button", {
            name: "Go to previous page",
        });
        await expect.element(prevBtn).toHaveAttribute("aria-disabled", "true");
    });

    it("enables next/last buttons on the first page", async () => {
        await render(Pagination, {
            ...baseProps,
            currentPage: 1,
            totalPages: 10,
        });

        const nextBtn = page.getByRole("button", { name: "Go to next page" });
        await expect.element(nextBtn).toHaveAttribute("aria-disabled", "false");

        const lastBtn = page.getByRole("button", { name: "Go to last page" });
        await expect.element(lastBtn).toHaveAttribute("aria-disabled", "false");
    });

    it("disables next/last buttons on the last page", async () => {
        await render(Pagination, {
            ...baseProps,
            currentPage: 10,
            totalPages: 10,
        });

        const nextBtn = page.getByRole("button", { name: "Go to next page" });
        await expect.element(nextBtn).toHaveAttribute("aria-disabled", "true");

        const lastBtn = page.getByRole("button", { name: "Go to last page" });
        await expect.element(lastBtn).toHaveAttribute("aria-disabled", "true");
    });

    it("highlights the current page with aria-current", async () => {
        const screen = await render(Pagination, {
            ...baseProps,
            currentPage: 5,
            totalPages: 10,
        });

        const currentPageEl = screen.container.querySelector(
            '[aria-current="page"]',
        );
        expect(currentPageEl).not.toBeNull();
        expect(currentPageEl!.textContent?.trim()).toBe("5");
    });

    it("shows ellipsis for middle page with many pages", async () => {
        const screen = await render(Pagination, {
            ...baseProps,
            currentPage: 5,
            totalPages: 10,
        });

        // Should have ellipsis elements (rendered as &hellip; which is the ... character)
        const ellipsisElements = screen.container.querySelectorAll(
            '[aria-hidden="true"]',
        );
        expect(ellipsisElements.length).toBeGreaterThan(0);
    });

    it("shows no ellipsis when there are few pages", async () => {
        const screen = await render(Pagination, {
            ...baseProps,
            currentPage: 2,
            totalPages: 4,
        });

        // With 4 pages and currentPage=2, all pages are within range so no ellipsis
        // Ellipsis spans contain the unicode hellip character (U+2026)
        const allSpans = screen.container.querySelectorAll("span");
        const ellipsisSpans = Array.from(allSpans).filter(
            (s) => s.textContent?.trim() === "…",
        );
        expect(ellipsisSpans.length).toBe(0);
    });

    it("calls onPageChange when a page number is clicked", async () => {
        const onPageChange = vi.fn();
        await render(Pagination, {
            ...baseProps,
            currentPage: 1,
            totalPages: 10,
            onPageChange,
        });

        const page3Link = page.getByRole("link", { name: "Go to page 3" });
        await page3Link.click();

        expect(onPageChange).toHaveBeenCalledWith(3);
    });

    it("builds correct href with anchor", async () => {
        const screen = await render(Pagination, {
            props: {
                currentPage: 1,
                totalPages: 10,
                baseHref: "/search",
                anchor: "results",
                ariaLabel: "Course results pagination",
                onPageChange: vi.fn(),
            },
        });

        const page2Link = screen.container.querySelector(
            'a[aria-label="Go to page 2"]',
        );
        expect(page2Link).not.toBeNull();
        expect(page2Link!.getAttribute("href")).toBe("/search?page=2#results");
    });

    it("uses the provided ariaLabel on the nav element", async () => {
        await render(Pagination, {
            ...baseProps,
            ariaLabel: "Search results pagination",
        });

        await expect
            .element(
                page.getByRole("navigation", {
                    name: "Search results pagination",
                }),
            )
            .toBeInTheDocument();
    });
});
