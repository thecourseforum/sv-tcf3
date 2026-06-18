import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AppLayoutTestWrapper from "./AppLayoutTestWrapper.svelte";
import type { MePersonalization } from "$lib/types/me";

const authenticatedMe: MePersonalization = {
    isAuthenticated: true,
    user: {
        id: 1,
        firstName: "Jane",
        lastName: "Doe",
        email: "jd4bc@virginia.edu",
        graduationYear: "2025",
    },
    votes: {},
    ownedReviewIds: new Set(),
};

describe("AppLayout", () => {
    it("renders children content in main area", async () => {
        await render(AppLayoutTestWrapper, {
            childText: "Hello Page",
        });

        await expect.element(page.getByText("Hello Page")).toBeInTheDocument();

        // Main element wraps the content
        await expect.element(page.getByRole("main")).toBeInTheDocument();
    });

    it("renders header and footer (anonymous default)", async () => {
        await render(AppLayoutTestWrapper, {
            childText: "Anonymous View",
        });

        // Header should have the home link
        await expect
            .element(page.getByRole("link", { name: "theCourseForum home" }))
            .toBeInTheDocument();

        // Footer renders copyright text
        await expect
            .element(
                page.getByText("theCourseForum. All rights reserved.", {
                    exact: false,
                }),
            )
            .toBeInTheDocument();

        // Anonymous user sees Sign In button
        await expect
            .element(page.getByRole("link", { name: "Sign In" }))
            .toBeInTheDocument();
    });

    it("shows authenticated user menu when me is provided", async () => {
        await render(AppLayoutTestWrapper, {
            me: authenticatedMe,
            childText: "Authenticated View",
        });

        // Should show user initials (JD for Jane Doe) instead of Sign In
        await expect.element(page.getByText("JD")).toBeInTheDocument();

        // Sign In link should NOT be present
        const signInLinks = page.getByRole("link", { name: "Sign In" });
        await expect.element(signInLinks).not.toBeInTheDocument();
    });

    it("displays flash messages when provided", async () => {
        await render(AppLayoutTestWrapper, {
            messages: [
                {
                    variant: "success",
                    title: "Review submitted!",
                    description: "Your review for CS 2150 has been published.",
                    dismissible: true,
                },
                {
                    variant: "danger",
                    title: "Error",
                    description: "Failed to save profile changes.",
                    dismissible: false,
                },
            ],
            childText: "Content",
        });

        // Both alerts should render
        await expect
            .element(page.getByText("Review submitted!"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText("Your review for CS 2150 has been published."),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Failed to save profile changes."))
            .toBeInTheDocument();
    });

    it("shows ad slot when showAd is true with ad content", async () => {
        await render(AppLayoutTestWrapper, {
            showAd: true,
            showAd2: true,
            adText: "Ad Placeholder",
            childText: "Page",
        });

        // Ad area rendered with complementary role
        await expect
            .element(page.getByRole("complementary", { name: "Advertisement" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Ad Placeholder"))
            .toBeInTheDocument();
    });

    it("does not show ad slot when showAd is false", async () => {
        const screen = await render(AppLayoutTestWrapper, {
            showAd: false,
            childText: "No ad page",
        });

        // No complementary region for ad
        const adRegion = screen.container.querySelector(
            '[role="complementary"][aria-label="Advertisement"]',
        );
        expect(adRegion).toBeNull();
    });

    it("renders modal when modalContent and modalOpen are provided", async () => {
        await render(AppLayoutTestWrapper, {
            showModal: true,
            modalOpen: true,
            modalTitle: "Confirm Action",
            modalText: "Are you sure?",
            childText: "Behind Modal",
        });

        // Modal dialog should be visible
        await expect.element(page.getByRole("dialog")).toBeInTheDocument();
        await expect
            .element(page.getByText("Confirm Action"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Are you sure?"))
            .toBeInTheDocument();
    });
});
