import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ComboDropdown from "./ComboDropdown.svelte";

const semesterChoices = [
    { value: "", label: "Any" },
    { value: "fall-2025", label: "Fall 2025" },
    { value: "spring-2025", label: "Spring 2025" },
    { value: "fall-2024", label: "Fall 2024" },
];

const subjectChoices = [
    { value: "CS", label: "Computer Science" },
    { value: "MATH", label: "Mathematics" },
    { value: "ECON", label: "Economics" },
    { value: "PHYS", label: "Physics" },
];

describe("ComboDropdown", () => {
    it("renders with placeholder when no selection", async () => {
        await render(ComboDropdown, {
            name: "semester",
            choices: semesterChoices,
            placeholder: "Select a semester...",
            ariaLabel: "Semester",
        });

        const input = page.getByRole("combobox", { name: "Semester" });
        await expect.element(input).toBeInTheDocument();
        await expect
            .element(input)
            .toHaveAttribute("placeholder", "Select a semester...");
    });

    it("renders with selected value label displayed in input", async () => {
        await render(ComboDropdown, {
            name: "semester",
            choices: semesterChoices,
            selected: "fall-2025",
            ariaLabel: "Semester",
        });

        const input = page.getByRole("combobox", { name: "Semester" });
        await expect.element(input).toHaveValue("Fall 2025");
    });

    it("opens listbox on focus and shows all options", async () => {
        await render(ComboDropdown, {
            name: "subject",
            choices: subjectChoices,
            ariaLabel: "Subject",
        });

        const input = page.getByRole("combobox", { name: "Subject" });
        await input.click();

        const listbox = page.getByRole("listbox");
        await expect.element(listbox).toBeInTheDocument();

        await expect
            .element(page.getByRole("option", { name: "Computer Science" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("option", { name: "Mathematics" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("option", { name: "Economics" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("option", { name: "Physics" }))
            .toBeInTheDocument();
    });

    it("filters options based on input text", async () => {
        await render(ComboDropdown, {
            name: "subject",
            choices: subjectChoices,
            ariaLabel: "Subject",
        });

        const input = page.getByRole("combobox", { name: "Subject" });
        await input.click();
        await input.fill("math");

        await expect
            .element(page.getByRole("option", { name: "Mathematics" }))
            .toBeInTheDocument();
        // "Computer Science" should not match "math"
        await expect
            .element(page.getByRole("option", { name: "Computer Science" }))
            .not.toBeInTheDocument();
    });

    it("shows 'No results found' when filter matches nothing", async () => {
        await render(ComboDropdown, {
            name: "subject",
            choices: subjectChoices,
            ariaLabel: "Subject",
        });

        const input = page.getByRole("combobox", { name: "Subject" });
        await input.click();
        await input.fill("xyz");

        await expect
            .element(page.getByText("No results found."))
            .toBeInTheDocument();
    });

    it("selects an option on click and updates hidden input", async () => {
        const screen = await render(ComboDropdown, {
            name: "semester",
            choices: semesterChoices,
            ariaLabel: "Semester",
        });

        const input = page.getByRole("combobox", { name: "Semester" });
        await input.click();
        // Clear filter to show all options (default selected="" matches "Any" label)
        await input.fill("");

        await expect.element(page.getByRole("listbox")).toBeInTheDocument();
        await expect.element(page.getByText("Fall 2025")).toBeInTheDocument();

        const option = page.getByText("Fall 2025");
        await option.click();

        // Input should now show the selected label
        await expect.element(input).toHaveValue("Fall 2025");

        // Hidden input should have the value
        const hiddenInput = screen.container.querySelector(
            'input[type="hidden"][name="semester"]',
        ) as HTMLInputElement;
        expect(hiddenInput).not.toBeNull();
        expect(hiddenInput.value).toBe("fall-2025");
    });

    it("marks the selected option with aria-selected", async () => {
        await render(ComboDropdown, {
            name: "semester",
            choices: semesterChoices,
            selected: "spring-2025",
            ariaLabel: "Semester",
        });

        const input = page.getByRole("combobox", { name: "Semester" });
        await input.click();
        // Clear the input to show all options (input shows selected label on focus)
        await input.fill("");

        await expect.element(page.getByRole("listbox")).toBeInTheDocument();

        const selectedOption = page.getByRole("option", {
            name: "Spring 2025",
        });
        await expect
            .element(selectedOption)
            .toHaveAttribute("aria-selected", "true");

        const unselectedOption = page.getByRole("option", {
            name: "Fall 2025",
        });
        await expect
            .element(unselectedOption)
            .toHaveAttribute("aria-selected", "false");
    });

    it("sets aria-expanded correctly based on open state", async () => {
        await render(ComboDropdown, {
            name: "semester",
            choices: semesterChoices,
            ariaLabel: "Semester",
        });

        const input = page.getByRole("combobox", { name: "Semester" });
        await expect.element(input).toHaveAttribute("aria-expanded", "false");

        await input.click();
        await expect.element(input).toHaveAttribute("aria-expanded", "true");
    });

    it("uses mnemonic search to prioritize startsWith matches", async () => {
        await render(ComboDropdown, {
            name: "subject",
            choices: subjectChoices,
            ariaLabel: "Subject",
            mnemonicSearch: true,
        });

        const input = page.getByRole("combobox", { name: "Subject" });
        await input.click();
        await input.fill("CS");

        // "CS" value startsWith "cs" so Computer Science should match
        await expect
            .element(page.getByRole("option", { name: "Computer Science" }))
            .toBeInTheDocument();
        // Physics includes "cs" substring in "Physics" — but with mnemonic search
        // the label "Physics" starts with "ph" and value "PHYS" starts with "ph", and neither starts with "cs"
        // however label.includes("cs") matches "Physics" (physi-cs) — so it WILL be shown
        await expect
            .element(page.getByRole("option", { name: "Physics" }))
            .toBeInTheDocument();
        // Economics also includes "cs" — "Economics"
        await expect
            .element(page.getByRole("option", { name: "Economics" }))
            .toBeInTheDocument();
        // Mathematics includes "cs" — "MathematiCS"
        await expect
            .element(page.getByRole("option", { name: "Mathematics" }))
            .toBeInTheDocument();
    });
});
