import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import SearchResultsTabs from "./SearchResultsTabs.svelte";

const defaultTabs = [
    { id: "courses", label: "Courses", count: 142 },
    { id: "instructors", label: "Instructors", count: 38 },
    { id: "departments", label: "Departments", count: 5 },
];

describe("SearchResultsTabs", () => {
    it("renders all tab labels and counts", async () => {
        await render(SearchResultsTabs, {
            tabs: defaultTabs,
            activeTab: "courses",
        });

        await expect.element(page.getByText("Courses")).toBeInTheDocument();
        await expect.element(page.getByText("Instructors")).toBeInTheDocument();
        await expect.element(page.getByText("Departments")).toBeInTheDocument();
        await expect
            .element(page.getByLabelText("142 results"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("38 results"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("5 results"))
            .toBeInTheDocument();
    });

    it("marks the active tab with aria-selected true", async () => {
        const screen = await render(SearchResultsTabs, {
            tabs: defaultTabs,
            activeTab: "instructors",
        });

        const activeTab = screen.container.querySelector(
            '[aria-selected="true"]',
        );
        expect(activeTab).not.toBeNull();
        expect(activeTab!.textContent).toContain("Instructors");

        const inactiveTabs = screen.container.querySelectorAll(
            '[aria-selected="false"]',
        );
        expect(inactiveTabs.length).toBe(2);
    });

    it("sets tabindex 0 on active tab and -1 on inactive tabs", async () => {
        const screen = await render(SearchResultsTabs, {
            tabs: defaultTabs,
            activeTab: "departments",
        });

        const tabs = screen.container.querySelectorAll('[role="tab"]');
        expect(tabs[0]!.getAttribute("tabindex")).toBe("-1");
        expect(tabs[1]!.getAttribute("tabindex")).toBe("-1");
        expect(tabs[2]!.getAttribute("tabindex")).toBe("0");
    });

    it("calls onTabChange when an inactive tab is clicked", async () => {
        const onTabChange = vi.fn();
        await render(SearchResultsTabs, {
            tabs: defaultTabs,
            activeTab: "courses",
            onTabChange,
        });

        await page.getByRole("tab", { name: /Instructors/ }).click();
        expect(onTabChange).toHaveBeenCalledWith("instructors");
    });

    it("does not call onTabChange when clicking the already active tab", async () => {
        const onTabChange = vi.fn();
        await render(SearchResultsTabs, {
            tabs: defaultTabs,
            activeTab: "courses",
            onTabChange,
        });

        await page.getByRole("tab", { name: /Courses/ }).click();
        expect(onTabChange).not.toHaveBeenCalled();
    });

    it("renders zero counts correctly", async () => {
        await render(SearchResultsTabs, {
            tabs: [
                { id: "courses", label: "Courses", count: 0 },
                { id: "instructors", label: "Instructors", count: 0 },
            ],
            activeTab: "courses",
        });

        await expect
            .element(page.getByLabelText("0 results").first())
            .toBeInTheDocument();
    });

    it("formats large counts with locale string in display text", async () => {
        await render(SearchResultsTabs, {
            tabs: [{ id: "courses", label: "Courses", count: 1024 }],
            activeTab: "courses",
        });

        // The visible text uses toLocaleString() producing "1,024"
        await expect.element(page.getByText("1,024")).toBeInTheDocument();
        // The aria-label uses raw number interpolation: "1024 results"
        await expect
            .element(page.getByLabelText("1024 results"))
            .toBeInTheDocument();
    });
});
