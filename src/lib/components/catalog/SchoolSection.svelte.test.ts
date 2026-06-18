import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import SchoolSection from "./SchoolSection.svelte";

const sampleDepartments = [
    { name: "Computer Science", href: "/departments/cs" },
    { name: "Electrical Engineering", href: "/departments/ee" },
    { name: "Systems Engineering", href: "/departments/se" },
];

describe("SchoolSection", () => {
    it("renders school name and department count in collapsed state", async () => {
        await render(SchoolSection, {
            id: 1,
            name: "School of Engineering and Applied Science",
            departmentCount: 3,
            departments: sampleDepartments,
        });

        await expect
            .element(
                page.getByText("School of Engineering and Applied Science"),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByText("3 departments"))
            .toBeInTheDocument();
    });

    it("uses singular 'department' when count is 1", async () => {
        await render(SchoolSection, {
            id: 2,
            name: "School of Architecture",
            departmentCount: 1,
            departments: [{ name: "Architecture", href: "/departments/arch" }],
        });

        await expect
            .element(page.getByText("1 department"))
            .toBeInTheDocument();
    });

    it("does not show departments when collapsed (defaultOpen=false)", async () => {
        const screen = await render(SchoolSection, {
            id: 3,
            name: "School of Engineering",
            departmentCount: 3,
            departments: sampleDepartments,
        });

        // The department content region should not exist
        const content = screen.container.querySelector("#school-3-content");
        expect(content).toBeNull();

        // The toggle button should indicate collapsed state
        const toggleBtn = page.getByRole("button", {
            name: /School of Engineering/,
        });
        await expect
            .element(toggleBtn)
            .toHaveAttribute("aria-expanded", "false");
    });

    it("shows departments when defaultOpen is true", async () => {
        await render(SchoolSection, {
            id: 4,
            name: "School of Engineering",
            departmentCount: 3,
            departments: sampleDepartments,
            defaultOpen: true,
        });

        // Department names should be visible
        await expect
            .element(page.getByText("Computer Science"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Electrical Engineering"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Systems Engineering"))
            .toBeInTheDocument();
    });

    it("expands on click and shows department links", async () => {
        const screen = await render(SchoolSection, {
            id: 5,
            name: "School of Engineering",
            departmentCount: 3,
            departments: sampleDepartments,
        });

        // Initially collapsed
        const toggleBtn = page.getByRole("button", {
            name: /School of Engineering/,
        });
        await expect
            .element(toggleBtn)
            .toHaveAttribute("aria-expanded", "false");

        // Click to expand
        await toggleBtn.click();

        // Now expanded
        await expect
            .element(toggleBtn)
            .toHaveAttribute("aria-expanded", "true");

        // Content region should appear with department links
        await expect
            .element(page.getByText("Computer Science"))
            .toBeInTheDocument();

        // Verify department links have correct hrefs
        const link = screen.container.querySelector(
            'a[href="/departments/cs"]',
        );
        expect(link).not.toBeNull();
    });

    it("collapses on second click", async () => {
        const screen = await render(SchoolSection, {
            id: 6,
            name: "School of Engineering",
            departmentCount: 3,
            departments: sampleDepartments,
            defaultOpen: true,
        });

        const toggleBtn = page.getByRole("button", {
            name: /School of Engineering/,
        });
        await expect
            .element(toggleBtn)
            .toHaveAttribute("aria-expanded", "true");

        // Click to collapse
        await toggleBtn.click();

        await expect
            .element(toggleBtn)
            .toHaveAttribute("aria-expanded", "false");

        // Content region should be removed
        const content = screen.container.querySelector("#school-6-content");
        expect(content).toBeNull();
    });
});
