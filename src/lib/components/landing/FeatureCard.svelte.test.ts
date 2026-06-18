import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import FeatureCard from "./FeatureCard.svelte";

describe("FeatureCard", () => {
    it("renders title, description, and link with correct href", async () => {
        const screen = await render(FeatureCard, {
            href: "/browse",
            icon: "search",
            title: "Browse Courses",
            description:
                "Search and filter thousands of courses by department, instructor, and more.",
        });

        await expect
            .element(page.getByText("Browse Courses"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText(
                    "Search and filter thousands of courses by department, instructor, and more.",
                ),
            )
            .toBeInTheDocument();

        const link = screen.container.querySelector("a");
        expect(link).not.toBeNull();
        expect(link!.getAttribute("href")).toBe("/browse");
    });

    it("sets aria-label on the link to the title", async () => {
        await render(FeatureCard, {
            href: "/schedule",
            icon: "calendar",
            title: "Build Your Schedule",
            description:
                "Plan your semester with our interactive schedule builder.",
        });

        await expect
            .element(page.getByRole("link", { name: "Build Your Schedule" }))
            .toBeInTheDocument();
    });

    it("does not show login message when requiresAuth is false", async () => {
        const screen = await render(FeatureCard, {
            href: "/browse",
            icon: "search",
            title: "Browse Courses",
            description: "Search and filter thousands of courses.",
            requiresAuth: false,
        });

        const lockSpan = screen.container.querySelector("span[aria-label]");
        expect(lockSpan).toBeNull();
    });

    it("shows default login message when requiresAuth is true", async () => {
        await render(FeatureCard, {
            href: "/login",
            icon: "calendar",
            title: "Build Your Schedule",
            description:
                "Plan your semester with our interactive schedule builder.",
            requiresAuth: true,
        });

        await expect
            .element(page.getByText("Sign in to access this feature"))
            .toBeInTheDocument();
    });

    it("shows custom loginMessage when requiresAuth is true", async () => {
        await render(FeatureCard, {
            href: "/login",
            icon: "edit",
            title: "Write a Review",
            description:
                "Share your experience and help other students choose courses.",
            requiresAuth: true,
            loginMessage: "Sign in to write a review",
        });

        await expect
            .element(page.getByText("Sign in to write a review"))
            .toBeInTheDocument();

        // The span should have aria-label matching the custom message
        await expect
            .element(page.getByRole("link", { name: "Write a Review" }))
            .toBeInTheDocument();
    });

    it("renders the icon container div", async () => {
        const screen = await render(FeatureCard, {
            href: "/browse",
            icon: "search",
            title: "Browse Courses",
            description: "Search courses.",
        });

        // Icon container should exist with expected sizing classes
        const iconContainer = screen.container.querySelector(".h-16.w-16");
        expect(iconContainer).not.toBeNull();
    });
});
