import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewForm from "./ReviewForm.svelte";

const baseUrls = {
    semestersUrl: "/api/semesters",
    instructorsUrl: "/api/instructors",
    duplicateCheckUrl: "/api/duplicate-check",
    zeroHoursCheckUrl: "/api/zero-hours-check",
    submitUrl: "/api/reviews",
};

const mockCourse = {
    id: "cs-2150",
    mnemonic: "CS",
    number: "2150",
    title: "Program and Data Representation",
};

const mockClub = {
    id: "club-42",
    name: "Hoos Coding",
};

describe("ReviewForm", () => {
    it("renders course mode heading and shows no-course-selected placeholder", async () => {
        await render(ReviewForm, {
            mode: "course",
            ...baseUrls,
        });

        await expect
            .element(page.getByText("Course Review"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("No course selected."))
            .toBeInTheDocument();
    });

    it("renders club mode heading and displays club name when initialClub provided", async () => {
        await render(ReviewForm, {
            mode: "club",
            initialClub: mockClub,
            initialSemester: { id: "spring-2025", label: "Spring 2025" },
            ...baseUrls,
        });

        await expect.element(page.getByText("Club Review")).toBeInTheDocument();
        await expect.element(page.getByText("Hoos Coding")).toBeInTheDocument();
    });

    it("displays course info when initialCourse is provided", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        await expect.element(page.getByText(/CS/)).toBeInTheDocument();
        await expect.element(page.getByText(/2150/)).toBeInTheDocument();
        await expect
            .element(page.getByText(/Program and Data Representation/))
            .toBeInTheDocument();
    });

    it("renders all four rating groups and workload fields", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            initialSemester: { id: "fall-2025", label: "Fall 2025" },
            initialInstructor: { id: "1", name: "Dr. Jane Smith" },
            ...baseUrls,
        });

        // Rating groups
        await expect
            .element(page.getByRole("group", { name: "Instructor rating" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("group", { name: "Enjoyability rating" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("group", { name: "Difficulty rating" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("group", { name: "Recommend rating" }))
            .toBeInTheDocument();

        // Workload fields
        await expect
            .element(page.getByLabelText("Reading"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Writing"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Group Work"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Homework"))
            .toBeInTheDocument();
    });

    it("submit button is disabled when logistics are incomplete", async () => {
        const screen = await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        const submitBtn = screen.container.querySelector(
            'button[type="submit"]',
        );
        expect(submitBtn).not.toBeNull();
        expect(submitBtn!.hasAttribute("disabled")).toBe(true);
    });

    it("has form with correct aria-label and action", async () => {
        const screen = await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        const form = screen.container.querySelector("form");
        expect(form).not.toBeNull();
        expect(form!.getAttribute("aria-label")).toBe("Write a review");
        expect(form!.getAttribute("action")).toBe("/api/reviews");
    });

    it("renders textarea for review text with correct label", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            initialSemester: { id: "fall-2025", label: "Fall 2025" },
            initialInstructor: { id: "1", name: "Dr. Jane Smith" },
            ...baseUrls,
        });

        await expect
            .element(page.getByLabelText("Review (optional)"))
            .toBeInTheDocument();
        await expect
            .element(page.getByPlaceholder("Share your experience..."))
            .toBeInTheDocument();
    });
});
