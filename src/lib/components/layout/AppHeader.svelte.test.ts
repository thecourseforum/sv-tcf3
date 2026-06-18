import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AppHeader from "./AppHeader.svelte";
import type { MePersonalization } from "$lib/types/me";

describe("AppHeader", () => {
    it("renders logo link with home href and aria-label", async () => {
        await render(AppHeader);

        const logoLink = page.getByRole("link", {
            name: "theCourseForum home",
        });
        await expect.element(logoLink).toBeInTheDocument();
        await expect.element(logoLink).toHaveAttribute("href", "/");
    });

    it("renders nav links (Browse, Departments, About)", async () => {
        await render(AppHeader, { currentRoute: "/" });

        await expect.element(page.getByText("Browse")).toBeInTheDocument();
        await expect.element(page.getByText("Departments")).toBeInTheDocument();
        await expect.element(page.getByText("About")).toBeInTheDocument();
    });

    it("marks active nav link with aria-current='page'", async () => {
        const screen = await render(AppHeader, { currentRoute: "/browse" });

        // The Browse link in the desktop nav should have aria-current="page"
        const browseLinks =
            screen.container.querySelectorAll('a[href="/browse"]');
        const desktopBrowseLink = browseLinks[0];
        expect(desktopBrowseLink).not.toBeNull();
        expect(desktopBrowseLink!.getAttribute("aria-current")).toBe("page");

        // About link should NOT have aria-current
        const aboutLinks =
            screen.container.querySelectorAll('a[href="/about"]');
        const desktopAboutLink = aboutLinks[0];
        expect(desktopAboutLink!.getAttribute("aria-current")).toBeNull();
    });

    it("shows Sign In button when anonymous (not authenticated)", async () => {
        await render(AppHeader);

        await expect.element(page.getByText("Sign In")).toBeInTheDocument();
    });

    it("shows user initials avatar when authenticated", async () => {
        const me: MePersonalization = {
            isAuthenticated: true,
            user: {
                id: 1,
                firstName: "Jane",
                lastName: "Doe",
                email: "jd4ab@virginia.edu",
                graduationYear: "2025",
            },
            votes: {},
            ownedReviewIds: new Set(),
        };

        await render(AppHeader, { me });

        // Should show user initials (JD) and NOT show Sign In
        await expect.element(page.getByText("JD")).toBeInTheDocument();

        // Sign In should not be present
        const signInLocator = page.getByText("Sign In");
        await expect.element(signInLocator).not.toBeInTheDocument();
    });

    it("shows search bar when showSearch is true", async () => {
        const screen = await render(AppHeader, {
            showSearch: true,
            mode: "courses",
        });

        // Search bar should have the placeholder with mode
        const searchInput = screen.container.querySelector(
            'input[placeholder="Search courses..."]',
        );
        expect(searchInput).not.toBeNull();
    });

    it("hides search bar when showSearch is false", async () => {
        const screen = await render(AppHeader, { showSearch: false });

        const searchInput = screen.container.querySelector(
            'input[type="search"], input[placeholder*="Search"]',
        );
        expect(searchInput).toBeNull();
    });

    it("displays clubs mode in search placeholder", async () => {
        const screen = await render(AppHeader, {
            showSearch: true,
            mode: "clubs",
        });

        const searchInput = screen.container.querySelector(
            'input[placeholder="Search clubs..."]',
        );
        expect(searchInput).not.toBeNull();
    });

    it("renders mode toggle with Courses and Clubs options", async () => {
        await render(AppHeader, { mode: "courses" });

        await expect.element(page.getByText("Courses")).toBeInTheDocument();
        await expect.element(page.getByText("Clubs")).toBeInTheDocument();
    });

    it("has a theme toggle button", async () => {
        const themeButton = page.getByRole("button", {
            name: /switch to (light|dark) theme/i,
        });
        await render(AppHeader);

        await expect.element(themeButton).toBeInTheDocument();
    });

    it("shows mobile menu button", async () => {
        await render(AppHeader);

        const mobileMenuBtn = page.getByRole("button", { name: "Open menu" });
        await expect.element(mobileMenuBtn).toBeInTheDocument();
        await expect
            .element(mobileMenuBtn)
            .toHaveAttribute("aria-expanded", "false");
    });
});
