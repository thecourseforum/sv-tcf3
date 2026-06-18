import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewWorkloadField from "./ReviewWorkloadField.svelte";

describe("ReviewWorkloadField", () => {
    it("renders label and hrs suffix", async () => {
        await render(ReviewWorkloadField, {
            name: "amount_reading",
            label: "Reading",
        });

        await expect.element(page.getByText("Reading")).toBeInTheDocument();
        await expect.element(page.getByText("hrs")).toBeInTheDocument();
    });

    it("renders input with correct id and attributes with default values", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "amount_reading",
            label: "Reading",
        });

        const input = screen.container.querySelector(
            "#workload-amount_reading",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.type).toBe("number");
        expect(input!.value).toBe("0");
        expect(input!.placeholder).toBe("0");
        expect(input!.getAttribute("min")).toBe("0");
        expect(input!.getAttribute("max")).toBe("20");
        expect(input!.getAttribute("step")).toBe("1");
    });

    it("renders the provided value", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "amount_reading",
            label: "Reading",
            value: 5,
        });

        const input = screen.container.querySelector(
            "#workload-amount_reading",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.value).toBe("5");
    });

    it("respects custom min and max props", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "amount_group",
            label: "Group Work",
            min: 1,
            max: 15,
        });

        const input = screen.container.querySelector(
            "#workload-amount_group",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.getAttribute("min")).toBe("1");
        expect(input!.getAttribute("max")).toBe("15");
    });

    it("calls onChange with name and numeric value on input", async () => {
        const onChange = vi.fn();
        const screen = await render(ReviewWorkloadField, {
            name: "amount_reading",
            label: "Reading",
            onChange,
        });

        const input = screen.container.querySelector(
            "#workload-amount_reading",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();

        // Simulate input event
        input!.value = "7";
        input!.dispatchEvent(new Event("input", { bubbles: true }));

        expect(onChange).toHaveBeenCalledWith("amount_reading", 7);
    });

    it("has aria-describedby pointing to the hrs hint", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "amount_reading",
            label: "Reading",
        });

        const input = screen.container.querySelector(
            "#workload-amount_reading",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.getAttribute("aria-describedby")).toBe(
            "workload-amount_reading-hint",
        );

        const hint = screen.container.querySelector(
            "#workload-amount_reading-hint",
        );
        expect(hint).not.toBeNull();
        expect(hint!.textContent?.trim()).toBe("hrs");
    });
});
