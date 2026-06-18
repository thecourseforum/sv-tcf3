<script lang="ts">
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import StatsCardTrio from "$lib/components/ratings/StatsCardTrio.svelte";
    import RatingsPanel from "$lib/components/ratings/RatingsPanel.svelte";
    import GradeDistributionChart from "$lib/components/ratings/GradeDistributionChart.svelte";
    import ReviewCard from "$lib/components/reviews/ReviewCard.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";
    import SectionCard from "$lib/components/catalog/SectionCard.svelte";

    let { data } = $props();

    // Breadcrumb: School -> /browse, Dept -> /{mnemonic}, Course -> /{m}/{n}, Instructor (current)
    const breadcrumbs = $derived([
        {
            label: data.course.school.name,
            href: "/browse",
        },
        {
            label: data.course.department.name,
            href: `/${data.course.mnemonic}`,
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

    // Separate lecture vs other sections
    const lectureSections = $derived(data.sections.filter((s) => s.isLecture));
    const otherSections = $derived(data.sections.filter((s) => !s.isLecture));

    // Build SIS href for a section
    function buildSisHref(sectionNumber: string): string {
        return `https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=${data.semCode}&class_nbr=${sectionNumber}`;
    }

    // Build base href for pagination (preserves sort param)
    const paginationBaseHref = $derived(
        `/${data.course.mnemonic}/${data.course.number}/${data.instructor.id}?sort=${data.sort}`,
    );
</script>

<svelte:head>
    <title
        >{data.course.mnemonic}
        {data.course.number} | {data.instructor.fullName} | theCourseForum</title
    >
    <meta
        name="description"
        content="Reviews for {data.instructor.fullName} teaching {data.course
            .mnemonic} {data.course.number} - {data.course.title}"
    />
    {#if !data.isCurrentSemester}
        <meta name="robots" content="noindex" />
    {/if}
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
    <!-- Breadcrumb -->
    <Breadcrumb items={breadcrumbs} />

    <!-- Header: Course as primary, instructor below -->
    <header class="mt-6">
        <h1 class="text-2xl font-bold text-[var(--fg)] sm:text-3xl">
            {data.course.mnemonic}
            {data.course.number}: {data.course.title}
        </h1>
        <div class="mt-2 flex flex-wrap items-center gap-3">
            <a
                href="/instructor/{data.instructor.id}"
                class="text-lg font-medium text-[var(--primary)] hover:underline"
            >
                {data.instructor.fullName}
            </a>
            <span
                class="inline-flex items-center rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--fg-muted)]"
            >
                Last taught: {data.semesterLastTaught}
            </span>
        </div>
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
                initialView="pie"
            />
        </section>
    {/if}

    <!-- Sections Panel -->
    {#if data.isCurrentSemester && data.sections.length > 0}
        <section class="mt-8" aria-label="Current sections">
            <div class="flex items-center gap-2">
                <h2 class="text-lg font-semibold text-[var(--fg)]">Sections</h2>
                <span
                    class="inline-flex items-center rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-xs font-medium text-[var(--fg-muted)]"
                >
                    {data.sections.length}
                </span>
            </div>
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
                {#if lectureSections.length > 0}
                    {#each lectureSections as section (section.number)}
                        <SectionCard
                            number={section.number}
                            type={section.type}
                            units={section.units
                                ? parseFloat(section.units)
                                : null}
                            times={section.times}
                            enrollmentTaken={section.enrollmentTaken}
                            enrollmentLimit={section.enrollmentLimit}
                            waitlistTaken={section.waitlistTaken}
                            waitlistLimit={section.waitlistLimit}
                            semCode={data.semCode}
                            href={buildSisHref(section.number)}
                        />
                    {/each}
                {/if}
                {#if otherSections.length > 0}
                    {#each otherSections as section (section.number)}
                        <SectionCard
                            number={section.number}
                            type={section.type}
                            units={section.units
                                ? parseFloat(section.units)
                                : null}
                            times={section.times}
                            enrollmentTaken={section.enrollmentTaken}
                            enrollmentLimit={section.enrollmentLimit}
                            waitlistTaken={section.waitlistTaken}
                            waitlistLimit={section.waitlistLimit}
                            semCode={data.semCode}
                            href={buildSisHref(section.number)}
                        />
                    {/each}
                {/if}
            </div>
        </section>
    {/if}

    <!-- Review Summary (LLM) -->
    {#if data.reviewSummary}
        <section class="mt-8" aria-label="Review summary">
            <div
                class="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
            >
                <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold text-[var(--fg)]"
                        >Review Summary</span
                    >
                    <span class="text-xs text-[var(--fg-muted)]">
                        Updated {new Date(
                            data.reviewSummary.updatedAt,
                        ).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                        })}
                    </span>
                </div>
                <p class="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {data.reviewSummary.summaryText}
                </p>
            </div>
        </section>
    {/if}

    <!-- Reviews Section -->
    <section class="mt-8" aria-label="Reviews" id="reviews">
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
                <h2 class="text-lg font-semibold text-[var(--fg)]">
                    {data.reviewCount}
                    {data.reviewCount === 1 ? "Review" : "Reviews"}
                </h2>
                <a
                    href="/reviews/new?course={data.course.id}&instructor={data
                        .instructor.id}"
                    class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        class="h-4 w-4"
                    >
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Review
                </a>
            </div>

            <!-- Sort Control (hidden when no reviews) -->
            {#if data.reviews.length > 0}
                <nav aria-label="Sort reviews" class="flex items-center gap-2">
                    <span class="text-sm text-[var(--fg-muted)]">Sort by:</span>
                    <div class="flex gap-1">
                        {#each sortOptions as option (option.value)}
                            <a
                                href="?sort={option.value}#reviews"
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
            {/if}
        </div>

        <!-- Review List -->
        {#if data.reviews.length > 0}
            <div class="mt-4 flex flex-col gap-4">
                {#each data.reviews as review (review.id)}
                    <ReviewCard {review} />
                {/each}
            </div>

            <!-- Pagination -->
            {#if data.totalPages > 1}
                <div class="mt-6">
                    <Pagination
                        currentPage={data.page}
                        totalPages={data.totalPages}
                        baseHref={paginationBaseHref}
                        anchor="reviews"
                        ariaLabel="Reviews pagination"
                    />
                </div>
            {/if}
        {:else}
            <div
                class="mt-6 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-8 text-center"
            >
                <svg
                    class="mx-auto h-10 w-10 text-[var(--fg-subtle)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                >
                    <path
                        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                    ></path>
                </svg>
                <h3 class="mt-3 text-base font-semibold text-[var(--fg)]">
                    No reviews yet
                </h3>
                <p class="mt-1 text-sm text-[var(--fg-muted)]">
                    Be the first to share your experience with this course!
                </p>
                <a
                    href="/reviews/new?course={data.course.id}&instructor={data
                        .instructor.id}"
                    class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        class="h-4 w-4"
                    >
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Review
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
