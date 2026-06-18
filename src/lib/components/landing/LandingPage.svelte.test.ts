import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import LandingPage from "./LandingPage.svelte";
import type { MePersonalization } from "$lib/types/me";

const authenticatedMe: MePersonalization = {
    isAuthenticated: true,
    user: {
        id: 42,
        firstName: "Jordan",
        lastName: "Lee",
        email: "jl4zx@virginia.edu",
        graduationYear: "2026",
    },
    votes: {},
    ownedReviewIds: new Set<string>(),
};

const anonymousMe: MePersonalization = {
    isAuthenticated: false,
    user: null,
    votes: {},
    ownedReviewIds: new Set<string>(),
};

const sampleReviews = [
    {
        href: "/courses/CS/2150/reviews/1",
        text: "Excellent course that covers data structures in depth.",
        source: "CS 2150 - Program & Data Representation",
    },
    {
        href: "/courses/ECON/2010/reviews/2",
        text: "Professor explains concepts clearly and the exams are fair.",
        source: "ECON 2010 - Principles of Economics",
    },
];

describe("LandingPage", () => {
    it("shows anonymous greeting in course mode", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
            me: anonymousMe,
        });

        await expect
            .element(page.getByText("Find your next course"))
            .toBeInTheDocument();
    });

    it("shows personalized greeting when authenticated", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("Welcome back, Jordan!"))
            .toBeInTheDocument();
    });

    it("renders course mode feature cards with correct titles", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
            me: anonymousMe,
        });

        await expect
            .element(page.getByRole("heading", { name: "Browse Courses" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Plan Your Schedule" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Write a Review" }))
            .toBeInTheDocument();
    });

    it("renders club mode with correct greeting and feature cards", async () => {
        await render(LandingPage, {
            modeNoun: "club",
            spotlightReviews: [],
            me: anonymousMe,
        });

        await expect
            .element(page.getByText("Find your next club"))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Browse Clubs" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Write a Review" }))
            .toBeInTheDocument();
        // Club mode should show club-specific description
        await expect
            .element(
                page.getByText(
                    "Discover clubs, read reviews, and find your community.",
                ),
            )
            .toBeInTheDocument();
    });

    it("shows login messages on auth-gated cards when unauthenticated", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
            me: anonymousMe,
        });

        await expect
            .element(page.getByText("Sign in to plan your schedule"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Sign in to write a review"))
            .toBeInTheDocument();
    });

    it("does not show login messages when authenticated", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("Sign in to plan your schedule"))
            .not.toBeInTheDocument();
        await expect
            .element(page.getByText("Sign in to write a review"))
            .not.toBeInTheDocument();
    });

    it("renders spotlight reviews section when reviews provided", async () => {
        const screen = await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: sampleReviews,
            me: anonymousMe,
        });

        await expect
            .element(page.getByText("What students are saying"))
            .toBeInTheDocument();
        // Marquee duplicates items for seamless scrolling, so use querySelector
        const reviewText = screen.container.querySelector("p.line-clamp-3");
        expect(reviewText).not.toBeNull();
        expect(reviewText!.textContent).toContain("Excellent course");
        // Verify source labels are present
        const sourceLabels = screen.container.querySelectorAll(
            ".text-xs.font-medium",
        );
        const sources = Array.from(sourceLabels).map((el) => el.textContent);
        expect(sources).toContain("CS 2150 - Program & Data Representation");
    });

    it("does not render spotlight section when reviews array is empty", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
            me: anonymousMe,
        });

        await expect
            .element(page.getByText("What students are saying"))
            .not.toBeInTheDocument();
    });
});
