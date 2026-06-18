import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewWorkloadField from "./ReviewWorkloadField.svelte";

describe("ReviewWorkloadField", () => {
    it("renders label and hrs/wk suffix", async () => {
        await render(ReviewWorkloadField, {
            name: "workload",
            label: "Weekly workload (hours)",
        });

        await expect
            .element(page.getByText("Weekly workload (hours)"))
            .toBeInTheDocument();
        await expect.element(page.getByText("hrs/wk")).toBeInTheDocument();
    });

    it("renders input with correct id and attributes when no value", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "workload",
            label: "Weekly workload (hours)",
        });

        const input = screen.container.querySelector(
            "#workload-workload",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.type).toBe("number");
        expect(input!.value).toBe("");
        expect(input!.placeholder).toBe("0");
        expect(input!.getAttribute("min")).toBe("0");
        expect(input!.getAttribute("max")).toBe("40");
        expect(input!.getAttribute("step")).toBe("0.5");
    });

    it("renders the provided value", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "workload",
            label: "Weekly workload (hours)",
            value: 5,
        });

        const input = screen.container.querySelector(
            "#workload-workload",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.value).toBe("5");
    });

    it("respects custom min and max props", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "club_hours",
            label: "Hours per week for this club",
            min: 1,
            max: 20,
        });

        const input = screen.container.querySelector(
            "#workload-club_hours",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.getAttribute("min")).toBe("1");
        expect(input!.getAttribute("max")).toBe("20");
    });

    it("calls onChange with name and numeric value on input", async () => {
        const onChange = vi.fn();
        const screen = await render(ReviewWorkloadField, {
            name: "workload",
            label: "Weekly workload (hours)",
            onChange,
        });

        const input = screen.container.querySelector(
            "#workload-workload",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();

        // Simulate input event
        input!.value = "7.5";
        input!.dispatchEvent(new Event("input", { bubbles: true }));

        expect(onChange).toHaveBeenCalledWith("workload", 7.5);
    });

    it("has aria-describedby pointing to the hrs/wk hint", async () => {
        const screen = await render(ReviewWorkloadField, {
            name: "workload",
            label: "Weekly workload (hours)",
        });

        const input = screen.container.querySelector(
            "#workload-workload",
        ) as HTMLInputElement;
        expect(input).not.toBeNull();
        expect(input!.getAttribute("aria-describedby")).toBe(
            "workload-workload-hint",
        );

        const hint = screen.container.querySelector("#workload-workload-hint");
        expect(hint).not.toBeNull();
        expect(hint!.textContent?.trim()).toBe("hrs/wk");
    });
});
