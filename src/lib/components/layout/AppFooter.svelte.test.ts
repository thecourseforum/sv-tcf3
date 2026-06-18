import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AppFooter from "./AppFooter.svelte";

describe("AppFooter", () => {
    it("renders theCourseForum brand in default courses mode", async () => {
        const screen = await render(AppFooter);

        const brandEl = screen.container.querySelector(
            ".text-lg.font-semibold",
        );
        expect(brandEl).not.toBeNull();
        expect(brandEl!.textContent?.trim()).toBe("theCourseForum");

        await expect
            .element(
                page.getByText(
                    "Course reviews and ratings by UVA students, for UVA students.",
                ),
            )
            .toBeInTheDocument();
    });

    it("renders theClubForum brand in clubs mode", async () => {
        const screen = await render(AppFooter, { mode: "clubs" });

        const brandEl = screen.container.querySelector(
            ".text-lg.font-semibold",
        );
        expect(brandEl).not.toBeNull();
        expect(brandEl!.textContent?.trim()).toBe("theClubForum");

        await expect
            .element(
                page.getByText(
                    "Discover and review student organizations at UVA.",
                ),
            )
            .toBeInTheDocument();
    });

    it("renders all three nav columns with headings", async () => {
        await render(AppFooter);

        await expect.element(page.getByText("Explore")).toBeInTheDocument();
        await expect.element(page.getByText("Community")).toBeInTheDocument();
        await expect.element(page.getByText("Account")).toBeInTheDocument();
    });

    it("renders nav links with correct hrefs", async () => {
        const screen = await render(AppFooter);

        const browseLink = screen.container.querySelector('a[href="/browse"]');
        expect(browseLink).not.toBeNull();
        expect(browseLink!.textContent?.trim()).toBe("Browse Courses");

        const reviewLink = screen.container.querySelector(
            'a[href="/reviews/new"]',
        );
        expect(reviewLink).not.toBeNull();
        expect(reviewLink!.textContent?.trim()).toBe("Write a Review");

        const profileLink =
            screen.container.querySelector('a[href="/profile"]');
        expect(profileLink).not.toBeNull();
        expect(profileLink!.textContent?.trim()).toBe("Profile");
    });

    it("renders social links with aria-labels and external target", async () => {
        const screen = await render(AppFooter);

        const githubLink = screen.container.querySelector(
            'a[aria-label="GitHub"]',
        );
        expect(githubLink).not.toBeNull();
        expect(githubLink!.getAttribute("href")).toBe(
            "https://github.com/thecourseforum",
        );
        expect(githubLink!.getAttribute("target")).toBe("_blank");
        expect(githubLink!.getAttribute("rel")).toBe("noopener noreferrer");

        const facebookLink = screen.container.querySelector(
            'a[aria-label="Facebook"]',
        );
        expect(facebookLink).not.toBeNull();

        const instagramLink = screen.container.querySelector(
            'a[aria-label="Instagram"]',
        );
        expect(instagramLink).not.toBeNull();
    });

    it("displays copyright with current year", async () => {
        const currentYear = new Date().getFullYear();
        await render(AppFooter);

        await expect
            .element(
                page.getByText(
                    `${currentYear} theCourseForum. All rights reserved.`,
                ),
            )
            .toBeInTheDocument();
    });
});
