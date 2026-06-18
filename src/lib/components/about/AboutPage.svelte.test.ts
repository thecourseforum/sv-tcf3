import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AboutPage from "./AboutPage.svelte";

const sampleExecutive = [
    {
        name: "Sarah Chen",
        initials: "SC",
        role: "President",
        classYear: "2025",
        githubUsername: "sarahchen",
    },
    {
        name: "James Park",
        initials: "JP",
        role: "Vice President",
        classYear: "2025",
    },
];

const sampleEngineering = [
    {
        name: "Alex Kim",
        initials: "AK",
        role: "Tech Lead",
        classYear: "2025",
        githubUsername: "alexkim",
    },
    {
        name: "Priya Patel",
        initials: "PP",
        role: "Backend Developer",
        classYear: "2026",
    },
];

const sampleDesign = [
    {
        name: "Zoe Taylor",
        initials: "ZT",
        role: "Design Lead",
        classYear: "2025",
    },
];

const sampleMarketing = [
    {
        name: "Rachel Green",
        initials: "RG",
        role: "Marketing Lead",
        classYear: "2025",
    },
];

const sampleFounders = [
    {
        name: "David Wilson",
        initials: "DW",
        role: "Co-Founder",
        classYear: "2007",
    },
];

const sampleContributors = [
    {
        group_name: "Fall 2024 Contributors",
        members: [
            {
                name: "Liam Foster",
                initials: "LF",
                role: "Developer",
                classYear: "2026",
            },
            {
                name: "Sophia Adams",
                initials: "SA",
                role: "Developer",
                classYear: "2027",
            },
        ],
    },
    {
        group_name: "Spring 2024 Contributors",
        members: [
            {
                name: "Isabella Nguyen",
                initials: "IN",
                role: "Developer",
                classYear: "2025",
            },
        ],
    },
];

const baseProps = {
    executiveTeam: sampleExecutive,
    engineeringTeam: sampleEngineering,
    designTeam: sampleDesign,
    marketingTeam: sampleMarketing,
    founders: sampleFounders,
    contributors: sampleContributors,
};

describe("AboutPage", () => {
    it("renders hero section with title and subtitle", async () => {
        await render(AboutPage, baseProps);

        await expect
            .element(page.getByRole("heading", { name: "theCourseForum" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Connecting you to the courses you love."))
            .toBeInTheDocument();
    });

    it("defaults to team tab showing team sections and member names", async () => {
        const screen = await render(AboutPage, baseProps);

        // Team tab panel should be visible (not hidden)
        const teamPanel = screen.container.querySelector("#panel-team");
        expect(teamPanel).not.toBeNull();
        expect(teamPanel!.getAttribute("hidden")).toBeNull();

        // Team section headings should appear
        await expect
            .element(page.getByRole("heading", { name: "Executive Team" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Engineering Team" }))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByRole("heading", {
                    name: "Design Team",
                    exact: true,
                }),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Marketing Team" }))
            .toBeInTheDocument();

        // Member names should appear
        await expect.element(page.getByText("Sarah Chen")).toBeInTheDocument();
        await expect.element(page.getByText("Alex Kim")).toBeInTheDocument();
    });

    it("history panel is hidden by default", async () => {
        const screen = await render(AboutPage, baseProps);

        const historyPanel = screen.container.querySelector("#panel-history");
        expect(historyPanel).not.toBeNull();
        expect(historyPanel!.hasAttribute("hidden")).toBe(true);
    });

    it("switches to history tab on click and shows history content", async () => {
        const screen = await render(AboutPage, baseProps);

        // Click history tab
        await page.getByRole("tab", { name: /History/ }).click();

        // History panel should now be visible
        const historyPanel = screen.container.querySelector("#panel-history");
        expect(historyPanel!.hasAttribute("hidden")).toBe(false);

        // Team panel should now be hidden
        const teamPanel = screen.container.querySelector("#panel-team");
        expect(teamPanel!.hasAttribute("hidden")).toBe(true);

        // History content should appear (timeline cards)
        await expect
            .element(page.getByRole("heading", { name: "Founding" }))
            .toBeInTheDocument();
        await expect.element(page.getByText(/Fall 2005/)).toBeInTheDocument();
    });

    it("switches to contributors tab and shows contributor groups", async () => {
        await render(AboutPage, baseProps);

        await page.getByRole("tab", { name: /Contributors/ }).click();

        // Founders section appears in contributors tab
        await expect
            .element(page.getByText("David Wilson"))
            .toBeInTheDocument();

        await expect
            .element(page.getByText("Fall 2024 Contributors"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Spring 2024 Contributors"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Liam Foster")).toBeInTheDocument();
        await expect
            .element(page.getByText("Isabella Nguyen"))
            .toBeInTheDocument();
    });

    it("shows empty state when contributors array is empty", async () => {
        await render(AboutPage, { ...baseProps, contributors: [] });

        await page.getByRole("tab", { name: /Contributors/ }).click();

        await expect
            .element(page.getByText("No contributors available."))
            .toBeInTheDocument();
    });

    it("switches to sponsors tab and shows sponsor message", async () => {
        await render(AboutPage, baseProps);

        await page.getByRole("tab", { name: /Sponsors/ }).click();

        await expect
            .element(page.getByRole("heading", { name: "Our Sponsors" }))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText(/sponsors help us keep theCourseForum running/),
            )
            .toBeInTheDocument();
    });
});
