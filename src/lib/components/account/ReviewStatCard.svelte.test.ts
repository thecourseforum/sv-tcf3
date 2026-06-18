import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewStatCard from "./ReviewStatCard.svelte";

describe("ReviewStatCard", () => {
    it("renders numeric value and label", async () => {
        const screen = await render(ReviewStatCard, {
            label: "Total Reviews",
            value: 42,
        });

        const valueEl = screen.container.querySelector("[aria-hidden='true']");
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("42");

        await expect
            .element(page.getByText("Total Reviews", { exact: true }))
            .toBeInTheDocument();
    });

    it("renders string value and label", async () => {
        const screen = await render(ReviewStatCard, {
            label: "Average Rating",
            value: "4.2",
        });

        const valueEl = screen.container.querySelector("[aria-hidden='true']");
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("4.2");

        await expect
            .element(page.getByText("Average Rating", { exact: true }))
            .toBeInTheDocument();
    });

    it("renders em-dash for no-data state", async () => {
        const screen = await render(ReviewStatCard, {
            label: "Average Rating",
            value: "—",
        });

        const valueEl = screen.container.querySelector("[aria-hidden='true']");
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("—");
    });

    it("provides accessible sr-only text combining label and value", async () => {
        const screen = await render(ReviewStatCard, {
            label: "Upvotes Received",
            value: 128,
        });

        const srEl = screen.container.querySelector(".sr-only");
        expect(srEl).not.toBeNull();
        expect(srEl!.textContent?.trim()).toBe("Upvotes Received: 128");
    });

    it("has correct structural styling classes", async () => {
        const screen = await render(ReviewStatCard, {
            label: "Total Reviews",
            value: 10,
        });

        const card = screen.container.querySelector("div");
        expect(card).not.toBeNull();
        expect(card!.className).toContain("rounded-2xl");
        expect(card!.className).toContain("flex");
        expect(card!.className).toContain("flex-col");
        expect(card!.className).toContain("items-center");
    });

    it("renders value with semibold 2xl styling", async () => {
        const screen = await render(ReviewStatCard, {
            label: "Total Reviews",
            value: 42,
        });

        const valueEl = screen.container.querySelector(
            ".text-2xl.font-semibold",
        );
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("42");
    });
});
