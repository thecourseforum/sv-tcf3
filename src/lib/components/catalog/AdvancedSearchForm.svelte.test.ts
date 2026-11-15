import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AdvancedSearchForm from "./AdvancedSearchForm.svelte";

const semesterChoices: Array<[string, string]> = [
    ["", "Any"],
    ["fall-2025", "Fall 2025"],
    ["spring-2025", "Spring 2025"],
];

const schoolChoices: Array<[string, string]> = [
    ["", "Any"],
    ["engr", "School of Engineering"],
    ["arts", "College of Arts & Sciences"],
];

const subjectChoices: Array<[string, string]> = [
    ["", "Any"],
    ["CS", "Computer Science"],
    ["MATH", "Mathematics"],
];

const sortChoices: Array<[string, string]> = [
    ["", "Default"],
    ["rating", "Rating (High to Low)"],
    ["difficulty", "Difficulty (Low to High)"],
];

const disciplineChoices: Array<[string, string]> = [
    ["", "Any"],
    ["hum", "Humanities"],
    ["eng", "Engineering"],
];

const daysChoices: Array<[string, string]> = [
    ["", "Any"],
    ["mwf", "MWF"],
    ["tr", "TR"],
];

const baseProps = {
    action: "/browse",
    semesterChoices,
    schoolChoices,
    subjectChoices,
    sortChoices,
    disciplineChoices,
    daysChoices,
};

describe("AdvancedSearchForm", () => {
    it("renders a form with correct action and aria-label", async () => {
        const screen = await render(AdvancedSearchForm, baseProps);

        const form = screen.container.querySelector("form");
        expect(form).not.toBeNull();
        expect(form!.getAttribute("action")).toBe("/browse");
        expect(form!.getAttribute("method")).toBe("GET");
        expect(form!.getAttribute("aria-label")).toBe("Advanced course search");
    });

    it("renders the three primary filter labels (Term, Department, Subject)", async () => {
        await render(AdvancedSearchForm, baseProps);

        await expect.element(page.getByText("Term")).toBeInTheDocument();
        await expect.element(page.getByText("Department")).toBeInTheDocument();
        await expect.element(page.getByText("Subject")).toBeInTheDocument();
    });

    it("does not show advanced filters by default", async () => {
        const screen = await render(AdvancedSearchForm, baseProps);

        // Advanced filter section should not exist
        const advancedSection =
            screen.container.querySelector("#advanced-filters");
        expect(advancedSection).toBeNull();

        // The toggle button should indicate collapsed state
        const toggleBtn = screen.container.querySelector(
            'button[aria-expanded="false"]',
        );
        expect(toggleBtn).not.toBeNull();
    });

    it("shows advanced filters when hasAdvancedParams is true", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            hasAdvancedParams: true,
        });

        // Advanced filter section should exist
        const advancedSection =
            screen.container.querySelector("#advanced-filters");
        expect(advancedSection).not.toBeNull();

        // The toggle button should indicate expanded state
        const toggleBtn = screen.container.querySelector(
            'button[aria-expanded="true"]',
        );
        expect(toggleBtn).not.toBeNull();

        // Advanced labels should be visible
        await expect.element(page.getByText("Sort By")).toBeInTheDocument();
        await expect.element(page.getByText("Discipline")).toBeInTheDocument();
        await expect
            .element(page.getByText("Days & Times"))
            .toBeInTheDocument();
    });

    it("toggles advanced filters on button click", async () => {
        const screen = await render(AdvancedSearchForm, baseProps);

        // Initially closed
        expect(screen.container.querySelector("#advanced-filters")).toBeNull();

        // Click the toggle button
        const toggleBtn = page.getByText("Advanced");
        await toggleBtn.click();

        // Now advanced section should appear
        const advancedSection =
            screen.container.querySelector("#advanced-filters");
        expect(advancedSection).not.toBeNull();
        await expect.element(page.getByText("Sort By")).toBeInTheDocument();
    });

    it("renders hidden inputs with correct names for form submission", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            hasAdvancedParams: true,
        });

        // Each ComboDropdown renders a hidden input with the name attribute
        const hiddenInputs = screen.container.querySelectorAll(
            'input[type="hidden"]',
        );
        const names = Array.from(hiddenInputs).map((el) =>
            el.getAttribute("name"),
        );

        expect(names).toContain("semester");
        expect(names).toContain("school");
        expect(names).toContain("subject");
        expect(names).toContain("sort");
        expect(names).toContain("discipline");
        expect(names).toContain("days");
    });

    it("pre-fills values from the values prop", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            values: { semester: "fall-2025", subject: "CS" },
        });

        // Hidden inputs should have the pre-filled values
        const semesterInput = screen.container.querySelector(
            'input[type="hidden"][name="semester"]',
        ) as HTMLInputElement | null;
        expect(semesterInput).not.toBeNull();
        expect(semesterInput!.value).toBe("fall-2025");

        const subjectInput = screen.container.querySelector(
            'input[type="hidden"][name="subject"]',
        ) as HTMLInputElement | null;
        expect(subjectInput).not.toBeNull();
        expect(subjectInput!.value).toBe("CS");
    });
    it("clears every filter, including text edited before searching", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            hasAdvancedParams: true,
            values: {
                semester: "fall-2025",
                school: "engr",
                subject: "CS",
                sort: "rating",
                course_number: "3100",
                title: "Original title",
                min_gpa: "3",
                component: "Lecture",
                instructor: "Smith",
                description: "programming",
                units_min: "1",
                units_max: "4",
                open_sections: "on",
                start_time: "09:00",
                end_time: "17:00",
                days: "mwf",
                discipline: "hum",
            },
        });

        await page.getByLabel("Title", { exact: true }).fill("Edited title");
        const clear = screen.container.querySelector('a[href="/browse"]')!;
        // Keep the component mounted so we test reset behavior without navigation.
        clear.addEventListener("click", (event) => event.preventDefault());
        await page.getByRole("link", { name: "Clear", exact: true }).click();

        const form = screen.container.querySelector("form")!;
        for (const [, value] of new FormData(form)) {
            expect(value).toBe("");
        }
        expect(
            form.querySelectorAll('input[type="checkbox"]:checked'),
        ).toHaveLength(0);
        await expect
            .element(page.getByLabel("Title", { exact: true }))
            .toHaveValue("");
        await expect
            .element(page.getByRole("combobox", { name: "Filter by subject" }))
            .toHaveValue("Any");
    });
});
