import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import SearchPage from "../../../routes/search/+page.svelte";

describe("search page pagination", () => {
    it("links to page 2 without cancelling navigation", async () => {
        const screen = await render(SearchPage, {
            data: {
                q: "CS",
                mode: "courses",
                page: 1,
                totalPages: 2,
                totalCourses: 16,
                defaultTab: "courses",
                results: {
                    courses: [
                        {
                            id: 1,
                            mnemonic: "CS",
                            number: 2100,
                            title: "Data Structures",
                            combinedMnemonicNumber: "CS 2100",
                            averageRating: null,
                            averageDifficulty: null,
                            averageGpa: null,
                            href: "/CS/2100",
                            similarity: 1,
                        },
                    ],
                    instructors: [],
                    subdepartments: [],
                },
            },
        });

        const page2Link = screen.container.querySelector<HTMLAnchorElement>(
            'a[aria-label="Go to page 2"]',
        );
        expect(page2Link?.getAttribute("href")).toBe(
            "/search?q=CS&mode=courses&page=2",
        );

        let preventedByPagination: boolean | undefined;
        const observeClick = (event: MouseEvent) => {
            preventedByPagination = event.defaultPrevented;
            // Keep the component-test iframe on the test runner page.
            event.preventDefault();
        };
        window.addEventListener("click", observeClick, { once: true });
        try {
            page2Link!.dispatchEvent(
                new MouseEvent("click", { bubbles: true, cancelable: true }),
            );
            expect(preventedByPagination).toBe(false);
        } finally {
            window.removeEventListener("click", observeClick);
        }
    });
});
