import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import Alert from "./Alert.svelte";

describe("Alert", () => {
    it("renders description text with info variant by default", async () => {
        const screen = await render(Alert, {
            description: "This is an informational message.",
        });

        await expect
            .element(page.getByText("This is an informational message."))
            .toBeInTheDocument();

        const container = screen.container.querySelector('[role="alert"]');
        expect(container).not.toBeNull();
        expect(container!.className).toContain("bg-blue-50");
    });

    it("renders title when provided", async () => {
        await render(Alert, {
            variant: "success",
            title: "Success!",
            description: "Your changes have been saved successfully.",
        });

        await expect.element(page.getByText("Success!")).toBeInTheDocument();
        await expect
            .element(
                page.getByText("Your changes have been saved successfully."),
            )
            .toBeInTheDocument();
    });

    it("does not render title element when title is omitted", async () => {
        const screen = await render(Alert, {
            variant: "info",
            description: "No title here.",
        });

        const titleEl = screen.container.querySelector(".font-semibold");
        expect(titleEl).toBeNull();
    });

    it("applies correct variant styles for each variant", async () => {
        const variants = [
            { variant: "info" as const, expectedClass: "bg-blue-50" },
            { variant: "success" as const, expectedClass: "bg-green-50" },
            { variant: "warning" as const, expectedClass: "bg-yellow-50" },
            { variant: "danger" as const, expectedClass: "bg-red-50" },
        ];

        for (const { variant, expectedClass } of variants) {
            const screen = await render(Alert, {
                variant,
                description: `${variant} message`,
            });

            const container = screen.container.querySelector('[role="alert"]');
            expect(container).not.toBeNull();
            expect(container!.className).toContain(expectedClass);
        }
    });

    it("shows dismiss button when dismissible is true", async () => {
        await render(Alert, {
            variant: "warning",
            title: "Heads up",
            description: "Your session will expire in 5 minutes.",
            dismissible: true,
        });

        await expect
            .element(page.getByRole("button", { name: "Dismiss alert" }))
            .toBeInTheDocument();
    });

    it("does not show dismiss button when dismissible is false", async () => {
        const screen = await render(Alert, {
            variant: "info",
            description: "Non-dismissible alert.",
        });

        const dismissBtn = screen.container.querySelector(
            'button[aria-label="Dismiss alert"]',
        );
        expect(dismissBtn).toBeNull();
    });

    it("hides alert when dismiss button is clicked", async () => {
        await render(Alert, {
            variant: "warning",
            description: "Dismissible alert content.",
            dismissible: true,
        });

        // Alert should be visible initially
        await expect
            .element(page.getByText("Dismissible alert content."))
            .toBeInTheDocument();

        // Click dismiss
        await page.getByRole("button", { name: "Dismiss alert" }).click();

        // Alert should be gone
        await expect
            .element(page.getByText("Dismissible alert content."))
            .not.toBeInTheDocument();
    });
});
