<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import SearchBar from "$lib/components/ui/SearchBar.svelte";
    import FeatureCard from "$lib/components/landing/FeatureCard.svelte";
    import LandingReviewMarquee from "$lib/components/landing/LandingReviewMarquee.svelte";

    let {
        modeNoun = "course",
        spotlightReviews = [],
        me = ANONYMOUS_ME,
    }: {
        modeNoun?: "course" | "club";
        spotlightReviews?: Array<{
            href: string;
            text: string;
            source: string;
        }>;
        me?: MePersonalization;
    } = $props();

    let isAuthenticated = $derived(me.isAuthenticated);
    let greeting = $derived(
        isAuthenticated && me.user
            ? `Welcome back, ${me.user.firstName}!`
            : `Find your next ${modeNoun}`,
    );
    let searchPlaceholder = $derived(
        modeNoun === "club"
            ? "Search clubs by name or category..."
            : "Search courses, instructors, or departments...",
    );
    let searchMode = $derived<"courses" | "clubs">(
        modeNoun === "club" ? "clubs" : "courses",
    );
</script>

<main class="flex flex-col items-center gap-12 px-4 py-12 sm:py-16">
    <!-- Hero Section -->
    <section
        class="flex w-full max-w-2xl flex-col items-center gap-6 text-center"
    >
        <h1
            class="text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl"
        >
            {greeting}
        </h1>
        <p class="max-w-md text-base text-[var(--fg-muted)]">
            {#if modeNoun === "club"}
                Discover clubs, read reviews, and find your community.
            {:else}
                Browse ratings, plan your schedule, and share reviews.
            {/if}
        </p>
        <SearchBar
            variant="hero"
            placeholder={searchPlaceholder}
            action="/search"
            mode={searchMode}
        />
    </section>

    <!-- Feature Cards Grid -->
    <section
        class="grid w-full max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Features"
    >
        {#if modeNoun === "club"}
            <FeatureCard
                href="/clubs"
                icon="search"
                title="Browse Clubs"
                description="Explore student organizations by category and interest."
            />
            <FeatureCard
                href="/reviews/new"
                icon="edit"
                title="Write a Review"
                description="Share your experience with a club to help others."
                requiresAuth={!isAuthenticated}
                loginMessage="Sign in to write a review"
            />
        {:else}
            <FeatureCard
                href="/browse"
                icon="search"
                title="Browse Courses"
                description="Explore departments, ratings, and grade distributions."
            />
            <FeatureCard
                href="/schedule"
                icon="calendar"
                title="Plan Your Schedule"
                description="Build and share your ideal semester schedule."
                requiresAuth={!isAuthenticated}
                loginMessage="Sign in to plan your schedule"
            />
            <FeatureCard
                href="/reviews/new"
                icon="edit"
                title="Write a Review"
                description="Rate a course and help fellow students choose wisely."
                requiresAuth={!isAuthenticated}
                loginMessage="Sign in to write a review"
            />
        {/if}
    </section>

    <!-- Spotlight Reviews Marquee -->
    {#if spotlightReviews.length > 0}
        <section class="w-full max-w-6xl" aria-label="Spotlight reviews">
            <h2 class="mb-4 text-center text-lg font-semibold text-[var(--fg)]">
                What students are saying
            </h2>
            <LandingReviewMarquee items={spotlightReviews} />
        </section>
    {/if}
</main>
