import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import MyReviewsPage from "./MyReviewsPage.svelte";
import type { MePersonalization } from "$lib/types/me";
import { ANONYMOUS_ME } from "$lib/types/me";
import type { UserReview } from "./MyReviewsPage.svelte";

const authenticatedMe: MePersonalization = {
    isAuthenticated: true,
    user: {
        id: 1,
        firstName: "Jane",
        lastName: "Doe",
        email: "jane@example.edu",
        graduationYear: "2025",
    },
    votes: { r1: 1, r3: -1 },
    ownedReviewIds: new Set(["r1", "r2", "r3"]),
};

function makeReview(
    id: string,
    overrides: Partial<UserReview> = {},
): UserReview {
    return {
        id,
        authorName: "Jane Doe",
        semester: "Fall 2024",
        createdAt: "2024-11-15",
        text: "Great course with engaging lectures.",
        rating: 4,
        difficulty: 3,
        enjoyability: 5,
        instructor: 4,
        recommendability: 4,
        sumVotes: 7,
        subjectHref: `/courses/CS-1110`,
        subjectLabel: "CS 1110 - Intro to Computing",
        ...overrides,
    };
}

describe("MyReviewsPage", () => {
    it("shows sign-in message when anonymous (unauthenticated)", async () => {
        await render(MyReviewsPage, {
            me: ANONYMOUS_ME,
        });

        await expect
            .element(page.getByText("Sign in to view your reviews."))
            .toBeInTheDocument();
        await expect.element(page.getByText("My Reviews")).toBeInTheDocument();
    });

    it("renders stats cards when authenticated with reviews", async () => {
        await render(MyReviewsPage, {
            totalReviewsWritten: 12,
            totalReviewUpvotes: 45,
            averageReviewRating: 4.2,
            reviews: { items: [], currentPage: 1, totalPages: 1 },
            me: authenticatedMe,
        });

        // ReviewStatCard renders both a visible value and a sr-only combined label
        // Use .first() to avoid strict mode violations from duplicate text
        await expect
            .element(page.getByText("Total Reviews", { exact: true }).first())
            .toBeInTheDocument();
        await expect
            .element(page.getByText("12", { exact: true }).first())
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText("Upvotes Received", { exact: true }).first(),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByText("45", { exact: true }).first())
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Average Rating", { exact: true }).first())
            .toBeInTheDocument();
        await expect
            .element(page.getByText("4.2", { exact: true }).first())
            .toBeInTheDocument();
    });

    it("shows em-dash for null averageReviewRating", async () => {
        await render(MyReviewsPage, {
            totalReviewsWritten: 0,
            totalReviewUpvotes: 0,
            averageReviewRating: null,
            reviews: { items: [], currentPage: 1, totalPages: 1 },
            me: authenticatedMe,
        });

        // The formatted average should be an em-dash when null
        await expect
            .element(page.getByText("—", { exact: true }).first())
            .toBeInTheDocument();
    });

    it("renders empty state message for courses mode", async () => {
        await render(MyReviewsPage, {
            totalReviewsWritten: 0,
            totalReviewUpvotes: 0,
            averageReviewRating: null,
            reviews: { items: [], currentPage: 1, totalPages: 1 },
            mode: "courses",
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("No reviews yet"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText("Start reviewing courses to see them here."),
            )
            .toBeInTheDocument();
    });

    it("renders empty state message for clubs mode", async () => {
        await render(MyReviewsPage, {
            totalReviewsWritten: 0,
            totalReviewUpvotes: 0,
            averageReviewRating: null,
            reviews: { items: [], currentPage: 1, totalPages: 1 },
            mode: "clubs",
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("Start reviewing clubs to see them here."))
            .toBeInTheDocument();
    });

    it("renders review cards with subject links when reviews exist", async () => {
        const reviews = [
            makeReview("r1", { subjectLabel: "CS 2150 - Program & Data" }),
            makeReview("r2", {
                subjectLabel: "ECON 2010 - Microeconomics",
                semester: "Spring 2024",
            }),
        ];

        await render(MyReviewsPage, {
            totalReviewsWritten: 2,
            totalReviewUpvotes: 14,
            averageReviewRating: 4.0,
            reviews: { items: reviews, currentPage: 1, totalPages: 1 },
            mode: "courses",
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("CS 2150 - Program & Data"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("ECON 2010 - Microeconomics"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Jane Doe").first())
            .toBeInTheDocument();
    });

    it("shows pagination when totalPages > 1", async () => {
        const reviews = [makeReview("r1")];

        await render(MyReviewsPage, {
            totalReviewsWritten: 25,
            totalReviewUpvotes: 50,
            averageReviewRating: 3.8,
            reviews: { items: reviews, currentPage: 2, totalPages: 5 },
            mode: "courses",
            me: authenticatedMe,
        });

        await expect
            .element(
                page.getByRole("navigation", { name: "Reviews pagination" }),
            )
            .toBeInTheDocument();
    });

    it("does not show pagination for single page", async () => {
        const reviews = [makeReview("r1")];

        const screen = await render(MyReviewsPage, {
            totalReviewsWritten: 1,
            totalReviewUpvotes: 1,
            averageReviewRating: 4.0,
            reviews: { items: reviews, currentPage: 1, totalPages: 1 },
            mode: "courses",
            me: authenticatedMe,
        });

        const nav = screen.container.querySelector(
            'nav[aria-label="Reviews pagination"]',
        );
        expect(nav).toBeNull();
    });

    it("shows delete button for owned reviews", async () => {
        const reviews = [makeReview("r1")];

        await render(MyReviewsPage, {
            totalReviewsWritten: 1,
            totalReviewUpvotes: 7,
            averageReviewRating: 4.0,
            reviews: { items: reviews, currentPage: 1, totalPages: 1 },
            mode: "courses",
            me: authenticatedMe,
            onDelete: () => {},
        });

        await expect
            .element(page.getByRole("button", { name: "Delete review" }))
            .toBeInTheDocument();
    });
});
