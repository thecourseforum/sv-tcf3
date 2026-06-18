import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import DropdownTestWrapper from "./DropdownTestWrapper.svelte";

describe("Dropdown", () => {
    it("renders trigger button with aria attributes when closed", async () => {
        await render(DropdownTestWrapper, {
            id: "test-closed",
            triggerText: "Menu",
            triggerAriaLabel: "Open menu",
        });

        const trigger = page.getByRole("button", { name: "Open menu" });
        await expect.element(trigger).toBeInTheDocument();
        await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
        await expect.element(trigger).toHaveAttribute("aria-haspopup", "true");
    });

    it("does not show menu content when closed", async () => {
        await render(DropdownTestWrapper, {
            id: "test-hidden",
            open: false,
        });

        const menu = page.getByRole("menu");
        await expect.element(menu).not.toBeInTheDocument();
    });

    it("shows menu content when open prop is true", async () => {
        await render(DropdownTestWrapper, {
            id: "test-open",
            open: true,
        });

        const menu = page.getByRole("menu");
        await expect.element(menu).toBeInTheDocument();
        await expect
            .element(page.getByRole("menuitem", { name: "Profile" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("menuitem", { name: "Settings" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("menuitem", { name: "Log out" }))
            .toBeInTheDocument();
    });

    it("toggles menu open on trigger click", async () => {
        await render(DropdownTestWrapper, {
            id: "test-toggle",
            triggerAriaLabel: "Toggle menu",
        });

        const trigger = page.getByRole("button", { name: "Toggle menu" });

        // Initially closed
        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();

        // Click to open
        await trigger.click();
        await expect.element(page.getByRole("menu")).toBeInTheDocument();
        await expect.element(trigger).toHaveAttribute("aria-expanded", "true");

        // Click to close
        await trigger.click();
        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
        await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("applies right-0 class when align is right", async () => {
        const screen = await render(DropdownTestWrapper, {
            id: "test-right",
            align: "right",
            open: true,
        });

        const menu = screen.container.querySelector('[role="menu"]');
        expect(menu).not.toBeNull();
        expect(menu!.className).toContain("right-0");
    });

    it("applies left-0 class when align is left", async () => {
        const screen = await render(DropdownTestWrapper, {
            id: "test-left",
            align: "left",
            open: true,
        });

        const menu = screen.container.querySelector('[role="menu"]');
        expect(menu).not.toBeNull();
        expect(menu!.className).toContain("left-0");
    });

    it("closes menu on Escape key press", async () => {
        await render(DropdownTestWrapper, {
            id: "test-escape",
            open: true,
        });

        // Menu is visible
        await expect.element(page.getByRole("menu")).toBeInTheDocument();

        // Press Escape
        await userEvent.keyboard("{Escape}");

        // Menu should be closed
        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
    });
});
