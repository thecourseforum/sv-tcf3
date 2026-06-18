<script lang="ts">
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import StatsCardTrio from "$lib/components/ratings/StatsCardTrio.svelte";
    import InstructorCard from "$lib/components/catalog/InstructorCard.svelte";
    import GradeDistributionChart from "$lib/components/ratings/GradeDistributionChart.svelte";

    let { data } = $props();

    const course = $derived(data.course);
    const instructors = $derived(data.instructors);
    const grades = $derived(data.grades);

    const breadcrumbItems = $derived([
        {
            label: course.subdepartment.name,
            href: `/browse/${course.mnemonic}`,
        },
        { label: `${course.mnemonic} ${course.number}` },
    ]);
</script>

<svelte:head>
    <title
        >{course.mnemonic}
        {course.number}: {course.title} | theCourseForum</title
    >
    <meta
        name="description"
        content="{course.mnemonic} {course.number} - {course.title}. Read reviews, see grade distributions, and find instructors."
    />
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
    <!-- Breadcrumb -->
    <Breadcrumb items={breadcrumbItems} />

    <!-- Course Header -->
    <header class="mt-6">
        <h1 class="text-2xl font-bold text-[var(--fg)] sm:text-3xl">
            {course.mnemonic}
            {course.number}: {course.title}
        </h1>
        <p class="mt-1 text-sm text-[var(--fg-muted)]">
            Last taught: {course.semesterLastTaught.label}
            {#if course.ratingCount > 0}
                <span class="mx-1">·</span>
                {course.ratingCount}
                {course.ratingCount === 1 ? "review" : "reviews"}
            {/if}
        </p>
    </header>

    <!-- Stats -->
    <section class="mt-6" aria-label="Course statistics">
        <StatsCardTrio
            rating={course.averageRating}
            difficulty={course.averageDifficulty}
            gpa={course.averageGpa}
        />
    </section>

    <!-- Grade Distribution -->
    {#if grades}
        <section class="mt-8" aria-label="Grade distribution">
            <h2 class="text-lg font-semibold text-[var(--fg)]">
                Grade Distribution
            </h2>
            <div class="mt-3">
                <GradeDistributionChart
                    grades={{
                        a_plus: grades.aPlus,
                        a: grades.a,
                        a_minus: grades.aMinus,
                        b_plus: grades.bPlus,
                        b: grades.b,
                        b_minus: grades.bMinus,
                        c_plus: grades.cPlus,
                        c: grades.c,
                        c_minus: grades.cMinus,
                        dfw: grades.dfw,
                    }}
                    averageGpa={grades.averageGpa}
                    totalEnrolled={grades.totalEnrolled}
                />
            </div>
        </section>
    {/if}

    <!-- Course Description -->
    {#if course.description}
        <section class="mt-8" aria-label="Course description">
            <h2 class="text-lg font-semibold text-[var(--fg)]">Description</h2>
            <p class="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                {course.description}
            </p>
        </section>
    {/if}

    <!-- Instructors -->
    {#if instructors.length > 0}
        <section class="mt-8" aria-label="Instructors">
            <h2 class="text-lg font-semibold text-[var(--fg)]">
                Instructors ({instructors.length})
            </h2>
            <div class="mt-3 grid gap-3">
                {#each instructors as instructor (instructor.instructorId)}
                    <InstructorCard
                        instructorId={instructor.instructorId}
                        courseId={course.id}
                        fullName={instructor.fullName}
                        semesterLastTaught={instructor.semesterLastTaught}
                        times={null}
                        rating={instructor.rating}
                        difficulty={instructor.difficulty}
                        gpa={instructor.gpa}
                        href={`/${course.mnemonic}/${course.number}/${instructor.instructorId}`}
                    />
                {/each}
            </div>
        </section>
    {/if}
</div>
