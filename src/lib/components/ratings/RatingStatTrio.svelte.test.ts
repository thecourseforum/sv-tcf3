import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import RatingStatTrio from "./RatingStatTrio.svelte";

describe("RatingStatTrio", () => {
    it("renders all three stats with correct labels", async () => {
        await render(RatingStatTrio, {
            rating: 4.5,
            difficulty: 2.0,
            gpa: 3.85,
        });

        await expect.element(page.getByText("Rating")).toBeInTheDocument();
        await expect.element(page.getByText("Difficulty")).toBeInTheDocument();
        await expect.element(page.getByText("GPA")).toBeInTheDocument();
    });

    it("formats rating and difficulty as decimal1, gpa as decimal2", async () => {
        await render(RatingStatTrio, {
            rating: 4.5,
            difficulty: 2.0,
            gpa: 3.85,
        });

        await expect.element(page.getByText("4.5")).toBeInTheDocument();
        await expect.element(page.getByText("2.0")).toBeInTheDocument();
        await expect.element(page.getByText("3.85")).toBeInTheDocument();
    });

    it("renders em-dashes for all null values", async () => {
        await render(RatingStatTrio, {
            rating: null,
            difficulty: null,
            gpa: null,
        });

        const dashes = page.getByText("—");
        await expect.element(dashes.first()).toBeInTheDocument();
    });

    it("handles partially missing values", async () => {
        await render(RatingStatTrio, {
            rating: 4.1,
            difficulty: null,
            gpa: 3.6,
        });

        await expect.element(page.getByText("4.1")).toBeInTheDocument();
        await expect.element(page.getByText("3.60")).toBeInTheDocument();
        // Difficulty should show em-dash
        await expect.element(page.getByText("—")).toBeInTheDocument();
    });

    it("has role=group with correct aria-label on the container", async () => {
        await render(RatingStatTrio, {
            rating: 3.2,
            difficulty: 3.8,
            gpa: 3.1,
        });

        await expect
            .element(page.getByRole("group", { name: "Rating statistics" }))
            .toBeInTheDocument();
    });

    it("contains divider styling between stats", async () => {
        const screen = await render(RatingStatTrio, {
            rating: 4.0,
            difficulty: 3.0,
            gpa: 3.5,
        });

        const container = screen.container.querySelector(".divide-x");
        expect(container).not.toBeNull();
    });
});
