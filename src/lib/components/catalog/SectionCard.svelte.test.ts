import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import SectionCard from "./SectionCard.svelte";

describe("SectionCard", () => {
    const defaultProps = {
        number: "12345",
        type: "Lecture",
        units: 3,
        times: "MoWeFr 10:00AM - 10:50AM",
        enrollmentTaken: 45,
        enrollmentLimit: 60,
        waitlistTaken: 0,
        waitlistLimit: 0,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=12345",
    };

    it("renders section number and type with units", async () => {
        await render(SectionCard, defaultProps);

        await expect
            .element(page.getByText("Section 12345"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText(/Lecture.*\(3 Units\)/))
            .toBeInTheDocument();
    });

    it("renders times when provided", async () => {
        await render(SectionCard, defaultProps);

        await expect
            .element(page.getByText("MoWeFr 10:00AM - 10:50AM"))
            .toBeInTheDocument();
    });

    it("does not render times when null", async () => {
        const screen = await render(SectionCard, {
            ...defaultProps,
            times: null,
        });

        // The clock icon + times container should not appear
        const timesSpan = screen.container.querySelector(
            '[class*="text-sm"][class*="fg-muted"] span',
        );
        // There should be no time text anywhere aside from enrollment labels
        expect(screen.container.textContent?.includes("MoWeFr")).toBe(false);
    });

    it("shows enrollment count as fraction", async () => {
        await render(SectionCard, defaultProps);

        await expect.element(page.getByText("45/60")).toBeInTheDocument();
    });

    it("uses success color when section is not full", async () => {
        const screen = await render(SectionCard, defaultProps);

        const enrollmentBar = screen.container.querySelector(
            '[role="progressbar"][aria-label*="Enrollment"]',
        );
        expect(enrollmentBar).not.toBeNull();
        const fill = enrollmentBar!.querySelector("div");
        expect(fill).not.toBeNull();
        expect(fill!.className).toContain("bg-[var(--success)]");
    });

    it("uses danger color when section is full", async () => {
        const screen = await render(SectionCard, {
            ...defaultProps,
            enrollmentTaken: 120,
            enrollmentLimit: 120,
        });

        const enrollmentBar = screen.container.querySelector(
            '[role="progressbar"][aria-label*="Enrollment"]',
        );
        expect(enrollmentBar).not.toBeNull();
        const fill = enrollmentBar!.querySelector("div");
        expect(fill).not.toBeNull();
        expect(fill!.className).toContain("bg-[var(--danger)]");
    });

    it("hides waitlist bar when waitlistLimit is 0", async () => {
        const screen = await render(SectionCard, defaultProps);

        const waitlistBar = screen.container.querySelector(
            '[role="progressbar"][aria-label*="Waitlist"]',
        );
        expect(waitlistBar).toBeNull();
    });

    it("shows waitlist bar when waitlistLimit > 0", async () => {
        await render(SectionCard, {
            ...defaultProps,
            enrollmentTaken: 150,
            enrollmentLimit: 150,
            waitlistTaken: 15,
            waitlistLimit: 30,
        });

        await expect.element(page.getByText("15/30")).toBeInTheDocument();
        await expect
            .element(
                page.getByRole("progressbar", {
                    name: "Waitlist: 15 of 30",
                }),
            )
            .toBeInTheDocument();
    });

    it("renders singular 'Unit' for units === 1", async () => {
        await render(SectionCard, {
            ...defaultProps,
            number: "56789",
            type: "Lab",
            units: 1,
        });

        await expect
            .element(page.getByText(/Lab.*\(1 Unit\)/))
            .toBeInTheDocument();
    });

    it("renders as a link with correct href and aria-label", async () => {
        const screen = await render(SectionCard, defaultProps);

        const link = screen.container.querySelector("a");
        expect(link).not.toBeNull();
        expect(link!.getAttribute("href")).toBe(defaultProps.href);
        expect(link!.getAttribute("target")).toBe("_blank");
        expect(link!.getAttribute("rel")).toBe("noopener noreferrer");
        expect(link!.getAttribute("aria-label")).toContain("Section 12345");
        expect(link!.getAttribute("aria-label")).toContain("opens in SIS");
    });
});
