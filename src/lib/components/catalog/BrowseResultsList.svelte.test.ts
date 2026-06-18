import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import BrowseResultsList from "./BrowseResultsList.svelte";

const sampleGrouped = {
    cs: {
        deptId: 1,
        subdeptName: "Computer Science",
        courses: [
            {
                mnemonic: "CS",
                number: "3240",
                title: "Advanced Software Development",
                semesterLastTaught: "Fall 2025",
                description:
                    "Analyzes modern software engineering practice for multi-person projects.",
                averageRating: 3.8,
                averageDifficulty: 3.2,
                averageGpa: 3.45,
                href: "/courses/cs-3240",
            },
            {
                mnemonic: "CS",
                number: "2150",
                title: "Program and Data Representation",
                semesterLastTaught: "Fall 2025",
                description:
                    "Introduces programs and data representation at the machine and assembly language level.",
                averageRating: 4.6,
                averageDifficulty: 2.1,
                averageGpa: 3.85,
                href: "/courses/cs-2150",
            },
        ],
    },
    math: {
        deptId: 2,
        subdeptName: "Mathematics",
        courses: [
            {
                mnemonic: "MATH",
                number: "3351",
                title: "Elementary Linear Algebra",
                semesterLastTaught: "Spring 2025",
                description: null,
                averageRating: 3.5,
                averageDifficulty: 3.4,
                averageGpa: 3.2,
                href: "/courses/math-3351",
            },
        ],
    },
};

describe("BrowseResultsList", () => {
    it("renders empty state with custom title and description", async () => {
        await render(BrowseResultsList, {
            grouped: {},
            total: 0,
            pageObj: null,
            emptyTitle: "No courses match your search",
            emptyDescription: "Try broadening your filters.",
        });

        await expect
            .element(page.getByText("No courses match your search"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Try broadening your filters."))
            .toBeInTheDocument();
    });

    it("renders default empty state text when no custom text provided", async () => {
        await render(BrowseResultsList, {
            grouped: {},
            total: 0,
            pageObj: null,
        });

        await expect
            .element(page.getByText("No results found"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText("Try adjusting your search or filter criteria."),
            )
            .toBeInTheDocument();
    });

    it("renders total count and department headings with courses", async () => {
        await render(BrowseResultsList, {
            grouped: sampleGrouped,
            total: 3,
            pageObj: null,
        });

        // Total count uses plural
        await expect
            .element(page.getByText("3 courses found"))
            .toBeInTheDocument();

        // Department headings
        await expect
            .element(page.getByText("Computer Science"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Mathematics")).toBeInTheDocument();

        // Course titles rendered via CourseCard
        await expect
            .element(page.getByText("Advanced Software Development"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Program and Data Representation"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Elementary Linear Algebra"))
            .toBeInTheDocument();
    });

    it("renders singular 'course' when total is 1", async () => {
        await render(BrowseResultsList, {
            grouped: {
                math: sampleGrouped.math,
            },
            total: 1,
            pageObj: null,
        });

        await expect
            .element(page.getByText("1 course found"))
            .toBeInTheDocument();
    });

    it("renders pagination when pageObj has totalPages > 1", async () => {
        await render(BrowseResultsList, {
            grouped: sampleGrouped,
            total: 87,
            pageObj: {
                currentPage: 3,
                totalPages: 9,
                baseHref: "/browse",
                anchor: "results",
            },
        });

        // Pagination nav should be present
        await expect
            .element(
                page.getByRole("navigation", {
                    name: "Browse results pagination",
                }),
            )
            .toBeInTheDocument();

        // Current page indicator
        await expect
            .element(page.getByText("87 courses found"))
            .toBeInTheDocument();
    });

    it("does not render pagination when pageObj is null", async () => {
        const screen = await render(BrowseResultsList, {
            grouped: sampleGrouped,
            total: 3,
            pageObj: null,
        });

        // No pagination nav should exist
        const nav = screen.container.querySelector(
            'nav[aria-label="Browse results pagination"]',
        );
        expect(nav).toBeNull();
    });

    it("does not render pagination when totalPages is 1", async () => {
        const screen = await render(BrowseResultsList, {
            grouped: sampleGrouped,
            total: 3,
            pageObj: {
                currentPage: 1,
                totalPages: 1,
                baseHref: "/browse",
            },
        });

        const nav = screen.container.querySelector(
            'nav[aria-label="Browse results pagination"]',
        );
        expect(nav).toBeNull();
    });
});
