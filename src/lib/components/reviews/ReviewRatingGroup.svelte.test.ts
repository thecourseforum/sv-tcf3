import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewRatingGroup from "./ReviewRatingGroup.svelte";

describe("ReviewRatingGroup", () => {
    it("renders label and all 5 rating buttons", async () => {
        await render(ReviewRatingGroup, {
            name: "instructor_rating",
            label: "Instructor Rating",
        });

        await expect
            .element(page.getByText("Instructor Rating"))
            .toBeInTheDocument();

        // All 5 radio buttons should be present
        await expect
            .element(page.getByRole("radio", { name: "1 out of 5" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("radio", { name: "5 out of 5" }))
            .toBeInTheDocument();
    });

    it("marks the correct button as selected when value is provided", async () => {
        await render(ReviewRatingGroup, {
            name: "instructor_rating",
            label: "Instructor Rating",
            value: 3,
        });

        const selectedBtn = page.getByRole("radio", { name: "3 out of 5" });
        await expect
            .element(selectedBtn)
            .toHaveAttribute("aria-checked", "true");

        // Other buttons should not be selected
        const otherBtn = page.getByRole("radio", { name: "1 out of 5" });
        await expect.element(otherBtn).toHaveAttribute("aria-checked", "false");
    });

    it("calls onChange with name and rating when a button is clicked", async () => {
        const onChange = vi.fn();
        await render(ReviewRatingGroup, {
            name: "enjoyability",
            label: "Enjoyability",
            onChange,
        });

        await page.getByRole("radio", { name: "4 out of 5" }).click();

        expect(onChange).toHaveBeenCalledWith("enjoyability", 4);
    });

    it("applies disabled attribute and styles when disabled", async () => {
        const screen = await render(ReviewRatingGroup, {
            name: "recommendability",
            label: "Recommendability",
            value: 4,
            disabled: true,
        });

        // All buttons should be disabled with correct styling
        const buttons = screen.container.querySelectorAll("button");
        expect(buttons.length).toBe(5);

        for (const btn of buttons) {
            expect(btn.disabled).toBe(true);
            expect(btn.className).toContain("opacity-50");
            expect(btn.className).toContain("cursor-not-allowed");
        }

        // The fieldset itself should be disabled
        const fieldset = screen.container.querySelector("fieldset");
        expect(fieldset).not.toBeNull();
        expect(fieldset!.disabled).toBe(true);
    });

    it("has correct ARIA structure with fieldset and radiogroup", async () => {
        await render(ReviewRatingGroup, {
            name: "difficulty",
            label: "Difficulty",
            value: 5,
        });

        await expect
            .element(page.getByRole("group", { name: "Difficulty rating" }))
            .toBeInTheDocument();

        await expect
            .element(
                page.getByRole("radiogroup", {
                    name: "Difficulty rating from 1 to 5",
                }),
            )
            .toBeInTheDocument();
    });

    it("updates selection visually after clicking a new value", async () => {
        await render(ReviewRatingGroup, {
            name: "instructor_rating",
            label: "Instructor Rating",
            value: 2,
        });

        // Initially value 2 is selected
        await expect
            .element(page.getByRole("radio", { name: "2 out of 5" }))
            .toHaveAttribute("aria-checked", "true");

        // Click value 5
        await page.getByRole("radio", { name: "5 out of 5" }).click();

        // Now value 5 should be selected
        await expect
            .element(page.getByRole("radio", { name: "5 out of 5" }))
            .toHaveAttribute("aria-checked", "true");

        // Value 2 should no longer be selected
        await expect
            .element(page.getByRole("radio", { name: "2 out of 5" }))
            .toHaveAttribute("aria-checked", "false");
    });
});
