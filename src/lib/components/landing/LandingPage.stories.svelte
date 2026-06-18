<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import LandingPage from "./LandingPage.svelte";

    type Props = ComponentProps<typeof LandingPage>;

    const { Story } = defineMeta({
        title: "landing/LandingPage",
        component: LandingPage,
        tags: ["autodocs"],
    });

    const sampleReviews = [
        {
            href: "/courses/CS/2150/reviews/1",
            text: "Excellent course that covers data structures in depth. The projects are challenging but rewarding.",
            source: "CS 2150 - Program & Data Representation",
        },
        {
            href: "/courses/ECON/2010/reviews/2",
            text: "Professor explains concepts clearly and the exams are fair. Would highly recommend.",
            source: "ECON 2010 - Principles of Economics",
        },
        {
            href: "/courses/PSYC/1010/reviews/3",
            text: "Fun intro class with engaging lectures. Light workload and interesting material.",
            source: "PSYC 1010 - Introduction to Psychology",
        },
        {
            href: "/courses/MATH/3351/reviews/4",
            text: "Tough but essential for engineering majors. Office hours are a must.",
            source: "MATH 3351 - Elementary Linear Algebra",
        },
        {
            href: "/courses/ENGR/1624/reviews/5",
            text: "Great hands-on introduction to engineering. The team project is a highlight.",
            source: "ENGR 1624 - Introduction to Engineering",
        },
    ];

    const authenticatedMe = {
        isAuthenticated: true,
        user: {
            id: 42,
            firstName: "Jordan",
            lastName: "Lee",
            email: "jl4zx@virginia.edu",
            graduationYear: "2026",
        },
        votes: {},
        ownedReviewIds: new Set<string>(),
    };

    const anonymousMe = {
        isAuthenticated: false,
        user: null,
        votes: {},
        ownedReviewIds: new Set<string>(),
    };
</script>

<Story
    name="AuthenticatedCoursesMode"
    args={{
        modeNoun: "course",
        spotlightReviews: sampleReviews,
        me: authenticatedMe,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="UnauthenticatedCoursesMode"
    args={{
        modeNoun: "course",
        spotlightReviews: sampleReviews,
        me: anonymousMe,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="ClubsMode"
    args={{
        modeNoun: "club",
        spotlightReviews: [
            {
                href: "/clubs/chess/reviews/1",
                text: "Welcoming community with weekly tournaments. Great for all skill levels.",
                source: "Chess Club",
            },
            {
                href: "/clubs/hiking/reviews/2",
                text: "Amazing weekend trips and a friendly group of outdoor enthusiasts.",
                source: "Hiking Club",
            },
        ],
        me: anonymousMe,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="NoSpotlightReviews"
    args={{
        modeNoun: "course",
        spotlightReviews: [],
        me: authenticatedMe,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="WithSpotlightReviews"
    args={{
        modeNoun: "course",
        spotlightReviews: sampleReviews,
        me: anonymousMe,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>
