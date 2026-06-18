import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import SearchBar from "./SearchBar.svelte";

describe("SearchBar", () => {
    it("renders default variant with placeholder and search role", async () => {
        await render(SearchBar, {
            placeholder: "Search courses or instructors...",
            value: "",
            action: "/search",
            mode: "courses",
        });

        await expect
            .element(page.getByRole("search", { name: "Search courses" }))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByRole("searchbox", {
                    name: "Search courses or instructors...",
                }),
            )
            .toBeInTheDocument();
    });

    it("renders hero variant with submit button", async () => {
        const screen = await render(SearchBar, {
            variant: "hero",
            placeholder: "Search for courses, instructors, or clubs...",
            value: "",
            action: "/search",
            mode: "courses",
        });

        await expect
            .element(page.getByRole("button", { name: "Submit search" }))
            .toBeInTheDocument();

        // Hero variant has larger input
        const input = screen.container.querySelector('input[type="search"]');
        expect(input).not.toBeNull();
        expect(input!.className).toContain("h-14");
    });

    it("default variant does NOT render submit button", async () => {
        const screen = await render(SearchBar, {
            variant: "default",
            placeholder: "Search...",
            value: "",
        });

        const submitBtn = screen.container.querySelector(
            'button[type="submit"]',
        );
        expect(submitBtn).toBeNull();
    });

    it("sets hidden mode input to the mode prop value", async () => {
        const screen = await render(SearchBar, {
            placeholder: "Search...",
            value: "",
            mode: "clubs",
        });

        const hiddenInput = screen.container.querySelector(
            'input[name="mode"]',
        ) as HTMLInputElement | null;
        expect(hiddenInput).not.toBeNull();
        expect(hiddenInput!.value).toBe("clubs");
    });

    it("sets the form action attribute from the action prop", async () => {
        const screen = await render(SearchBar, {
            placeholder: "Search...",
            value: "",
            action: "/custom-search",
        });

        const form = screen.container.querySelector("form");
        expect(form).not.toBeNull();
        expect(form!.getAttribute("action")).toBe("/custom-search");
    });

    it("renders inline variant with compact input styling", async () => {
        const screen = await render(SearchBar, {
            variant: "default",
            placeholder: "Quick search...",
            value: "",
            inline: true,
        });

        const input = screen.container.querySelector('input[type="search"]');
        expect(input).not.toBeNull();
        expect(input!.className).toContain("h-9");
        expect(input!.className).toContain("pl-9");
    });

    it("renders autocomplete hidden inputs when props provided", async () => {
        const screen = await render(SearchBar, {
            placeholder: "Search...",
            value: "",
            autocompleteAction: "/api/autocomplete",
            autocompleteTarget: "#results",
        });

        const acActionInput = screen.container.querySelector(
            'input[name="autocomplete_action"]',
        ) as HTMLInputElement | null;
        expect(acActionInput).not.toBeNull();
        expect(acActionInput!.value).toBe("/api/autocomplete");

        const acTargetInput = screen.container.querySelector(
            'input[name="autocomplete_target"]',
        ) as HTMLInputElement | null;
        expect(acTargetInput).not.toBeNull();
        expect(acTargetInput!.value).toBe("#results");
    });
});
