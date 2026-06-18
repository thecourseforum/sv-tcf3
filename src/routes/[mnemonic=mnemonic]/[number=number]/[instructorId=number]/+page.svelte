<script lang="ts">
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import StatsCardTrio from "$lib/components/ratings/StatsCardTrio.svelte";
    import RatingsPanel from "$lib/components/ratings/RatingsPanel.svelte";
    import GradeDistributionChart from "$lib/components/ratings/GradeDistributionChart.svelte";
    import ReviewCard from "$lib/components/reviews/ReviewCard.svelte";
    import type { ReviewData } from "$lib/components/reviews/ReviewCard.svelte";

    let { data } = $props();

    const breadcrumbs = $derived([
        { label: "Home", href: "/" },
        {
            label: data.course.mnemonic,
            href: `/browse/${data.course.mnemonic}`,
        },
        {
            label: `${data.course.mnemonic} ${data.course.number}`,
            href: `/${data.course.mnemonic}/${data.course.number}`,
        },
        { label: data.instructor.fullName },
    ]);

    const sortOptions = [
        { value: "recent", label: "Most Recent" },
        { value: "helpful", label: "Most Helpful" },
        { value: "highest", label: "Highest Rated" },
        { value: "lowest", label: "Lowest Rated" },
    ] as const;

    // Compute composite rating for StatsCardTrio
    const compositeRating = $derived(
        data.ratingAverages.instructor !== null &&
            data.ratingAverages.enjoyability !== null &&
            data.ratingAverages.recommendability !== null
            ? (data.ratingAverages.instructor +
                  data.ratingAverages.enjoyability +
                  data.ratingAverages.recommendability) /
                  3
            : null,
    );
</script>

<svelte:head>
    <title
        >{data.instructor.fullName} - {data.course.mnemonic}
        {data.course.number} | theCourseForum</title
    >
    <meta
        name="description"
        content="Reviews for {data.instructor.fullName} teaching {data.course
            .mnemonic} {data.course.number} - {data.course.title}"
    />
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
    <!-- Breadcrumb -->
    <Breadcrumb items={breadcrumbs} />

    <!-- Header -->
    <header class="mt-6">
        <h1 class="text-2xl font-bold text-[var(--fg)] sm:text-3xl">
            {data.instructor.fullName}
        </h1>
        <p class="mt-1 text-lg text-[var(--fg-muted)]">
            <a
                href="/{data.course.mnemonic}/{data.course.number}"
                class="text-[var(--primary)] hover:underline"
            >
                {data.course.mnemonic}
                {data.course.number}
            </a>
            &mdash; {data.course.title}
        </p>
        <p class="mt-1 text-sm text-[var(--fg-subtle)]">
            {data.reviewCount}
            {data.reviewCount === 1 ? "review" : "reviews"}
        </p>
    </header>

    <!-- Stats Overview -->
    <section class="mt-8" aria-label="Rating statistics">
        <StatsCardTrio
            rating={compositeRating}
            difficulty={data.ratingAverages.difficulty}
            gpa={data.grades?.averageGpa ?? null}
        />
    </section>

    <!-- Ratings Panel -->
    {#if data.ratingAverages.instructor !== null}
        <section class="mt-8" aria-label="Detailed ratings breakdown">
            <h2 class="mb-4 text-lg font-semibold text-[var(--fg)]">
                Rating Breakdown
            </h2>
            <RatingsPanel
                instructor={data.ratingAverages.instructor}
                enjoyability={data.ratingAverages.enjoyability}
                difficulty={data.ratingAverages.difficulty}
                recommendability={data.ratingAverages.recommendability}
                amountReading={data.ratingAverages.amountReading}
                amountWriting={data.ratingAverages.amountWriting}
                amountGroup={data.ratingAverages.amountGroup}
                amountHomework={data.ratingAverages.amountHomework}
                totalHours={data.ratingAverages.totalHours}
            />
        </section>
    {/if}

    <!-- Grade Distribution -->
    {#if data.grades}
        <section class="mt-8" aria-label="Grade distribution">
            <h2 class="mb-4 text-lg font-semibold text-[var(--fg)]">
                Grade Distribution
            </h2>
            <GradeDistributionChart
                grades={data.grades.grades}
                averageGpa={data.grades.averageGpa}
                totalEnrolled={data.grades.totalEnrolled}
            />
        </section>
    {/if}

    <!-- Reviews Section -->
    <section class="mt-8" aria-label="Reviews">
        <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-[var(--fg)]">Reviews</h2>

            <!-- Sort Control -->
            <nav aria-label="Sort reviews" class="flex items-center gap-2">
                <span class="text-sm text-[var(--fg-muted)]">Sort by:</span>
                <div class="flex gap-1">
                    {#each sortOptions as option (option.value)}
                        <a
                            href="?sort={option.value}"
                            class="rounded-full px-3 py-1 text-sm transition-colors {data.sort ===
                            option.value
                                ? 'bg-[var(--primary)] text-white font-medium'
                                : 'bg-[var(--bg-muted)] text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'}"
                            aria-current={data.sort === option.value
                                ? "true"
                                : undefined}
                        >
                            {option.label}
                        </a>
                    {/each}
                </div>
            </nav>
        </div>

        <!-- Review List -->
        {#if data.reviews.length > 0}
            <div class="mt-4 flex flex-col gap-4">
                {#each data.reviews as review (review.id)}
                    <ReviewCard {review} />
                {/each}
            </div>
        {:else}
            <div
                class="mt-6 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-8 text-center"
            >
                <p class="text-[var(--fg-muted)]">
                    No reviews yet for {data.instructor.fullName} in {data
                        .course.mnemonic}
                    {data.course.number}.
                </p>
                <a
                    href="/reviews/new"
                    class="mt-3 inline-block text-sm font-medium text-[var(--primary)] hover:underline"
                >
                    Be the first to write a review
                </a>
            </div>
        {/if}
    </section>

    <!-- Embed visible reviewIds for client-side /api/me hydration -->
    {#if data.reviewIds.length > 0}
        <div
            hidden
            data-review-ids={data.reviewIds.join(",")}
            aria-hidden="true"
        ></div>
    {/if}
</div>
