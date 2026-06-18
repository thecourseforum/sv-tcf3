import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import InstructorCard from "./InstructorCard.svelte";

describe("InstructorCard", () => {
    it("renders instructor name and semester", async () => {
        await render(InstructorCard, {
            instructorId: 101,
            courseId: 42,
            fullName: "Aaron Bloomfield",
            semesterLastTaught: "Fall 2024",
            times: { "001": ["MWF 10:00-10:50"] },
            rating: 4.2,
            difficulty: 3.1,
            gpa: 3.45,
            href: "/instructor/101/course/42",
        });

        await expect
            .element(page.getByText("Aaron Bloomfield"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Fall 2024")).toBeInTheDocument();
    });

    it("renders as a link with correct href and aria-label", async () => {
        const screen = await render(InstructorCard, {
            instructorId: 101,
            courseId: 42,
            fullName: "Aaron Bloomfield",
            semesterLastTaught: "Fall 2024",
            times: null,
            rating: 4.2,
            difficulty: 3.1,
            gpa: 3.45,
            href: "/instructor/101/course/42",
        });

        const link = screen.container.querySelector("a");
        expect(link).not.toBeNull();
        expect(link!.getAttribute("href")).toBe("/instructor/101/course/42");
        expect(link!.getAttribute("aria-label")).toBe(
            "Instructor Aaron Bloomfield, last taught Fall 2024",
        );
    });

    it("renders section times when times are provided", async () => {
        await render(InstructorCard, {
            instructorId: 101,
            courseId: 42,
            fullName: "Aaron Bloomfield",
            semesterLastTaught: "Fall 2024",
            times: { "001": ["MWF 10:00-10:50"] },
            rating: 4.2,
            difficulty: 3.1,
            gpa: 3.45,
            href: "/instructor/101/course/42",
        });

        await expect
            .element(page.getByRole("list", { name: "Section times" }))
            .toBeInTheDocument();
        await expect.element(page.getByText("001:")).toBeInTheDocument();
        await expect
            .element(page.getByText("MWF 10:00-10:50"))
            .toBeInTheDocument();
    });

    it("does not render section times when times is null", async () => {
        const screen = await render(InstructorCard, {
            instructorId: 102,
            courseId: 42,
            fullName: "Mark Floryan",
            semesterLastTaught: "Spring 2024",
            times: null,
            rating: 4.6,
            difficulty: 2.8,
            gpa: 3.72,
            href: "/instructor/102/course/42",
        });

        const list = screen.container.querySelector(
            '[aria-label="Section times"]',
        );
        expect(list).toBeNull();
    });

    it("renders multiple sections with their times", async () => {
        await render(InstructorCard, {
            instructorId: 104,
            courseId: 42,
            fullName: "Robbie Hott",
            semesterLastTaught: "Fall 2024",
            times: {
                "001": ["MWF 9:00-9:50"],
                "002": ["MWF 11:00-11:50"],
                "003": ["TR 14:00-15:15"],
            },
            rating: 3.8,
            difficulty: 3.5,
            gpa: 3.38,
            href: "/instructor/104/course/42",
        });

        await expect.element(page.getByText("001:")).toBeInTheDocument();
        await expect.element(page.getByText("002:")).toBeInTheDocument();
        await expect.element(page.getByText("003:")).toBeInTheDocument();
        await expect
            .element(page.getByText("MWF 9:00-9:50"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("TR 14:00-15:15"))
            .toBeInTheDocument();
    });

    it("renders rating stats with correct labels", async () => {
        await render(InstructorCard, {
            instructorId: 101,
            courseId: 42,
            fullName: "Aaron Bloomfield",
            semesterLastTaught: "Fall 2024",
            times: null,
            rating: 4.2,
            difficulty: 3.1,
            gpa: 3.45,
            href: "/instructor/101/course/42",
        });

        await expect.element(page.getByText("Rating")).toBeInTheDocument();
        await expect.element(page.getByText("Difficulty")).toBeInTheDocument();
        await expect.element(page.getByText("GPA")).toBeInTheDocument();
        await expect.element(page.getByText("4.2")).toBeInTheDocument();
        await expect.element(page.getByText("3.1")).toBeInTheDocument();
        await expect.element(page.getByText("3.45")).toBeInTheDocument();
    });

    it("renders em-dashes when all ratings are null", async () => {
        await render(InstructorCard, {
            instructorId: 103,
            courseId: 42,
            fullName: "Luther Tychonievich",
            semesterLastTaught: "Fall 2023",
            times: { "001": ["TR 9:30-10:45"] },
            rating: null,
            difficulty: null,
            gpa: null,
            href: "/instructor/103/course/42",
        });

        const dashes = page.getByText("—");
        await expect.element(dashes.first()).toBeInTheDocument();
    });
});
