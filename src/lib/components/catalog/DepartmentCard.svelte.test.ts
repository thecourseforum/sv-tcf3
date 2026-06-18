import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import DepartmentCard from "./DepartmentCard.svelte";

describe("DepartmentCard", () => {
    it("renders the department name", async () => {
        await render(DepartmentCard, {
            name: "Computer Science",
            href: "/departments/cs",
        });

        await expect
            .element(page.getByText("Computer Science"))
            .toBeInTheDocument();
    });

    it("renders as a link with correct href", async () => {
        const screen = await render(DepartmentCard, {
            name: "Computer Science",
            href: "/departments/cs",
        });

        const link = screen.container.querySelector("a");
        expect(link).not.toBeNull();
        expect(link!.getAttribute("href")).toBe("/departments/cs");
    });

    it("renders a long department name without truncation", async () => {
        await render(DepartmentCard, {
            name: "Electrical and Computer Engineering with Extended Program Name",
            href: "/departments/ece",
        });

        await expect
            .element(
                page.getByText(
                    "Electrical and Computer Engineering with Extended Program Name",
                ),
            )
            .toBeInTheDocument();
    });

    it("contains an arrow icon that is hidden from assistive tech", async () => {
        const screen = await render(DepartmentCard, {
            name: "Mathematics",
            href: "/departments/math",
        });

        const svg = screen.container.querySelector('[aria-hidden="true"]');
        expect(svg).not.toBeNull();
    });

    it("has the expected card styling classes", async () => {
        const screen = await render(DepartmentCard, {
            name: "Physics",
            href: "/departments/phys",
        });

        const link = screen.container.querySelector("a");
        expect(link).not.toBeNull();
        expect(link!.className).toContain("rounded-xl");
        expect(link!.className).toContain("border");
        expect(link!.className).toContain("no-underline");
    });
});
