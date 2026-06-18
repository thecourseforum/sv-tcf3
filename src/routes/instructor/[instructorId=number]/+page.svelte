<script lang="ts">
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import StatsCardTrio from "$lib/components/ratings/StatsCardTrio.svelte";
    import type {
        InstructorDetail,
        InstructorCourseBreakdown,
    } from "$lib/server/db/queries";

    interface SubdeptGroup {
        subdepartmentName: string;
        courses: InstructorCourseBreakdown[];
    }

    let { data }: { data: { instructor: InstructorDetail } } = $props();

    const instructor = $derived(data.instructor);

    const breadcrumbItems = $derived([
        { label: "Home", href: "/" },
        { label: instructor.fullName },
    ]);

    // Group courses by subdepartment
    const coursesBySubdept = $derived(
        instructor.courses.reduce<Record<string, SubdeptGroup>>(
            (acc, course) => {
                const key = course.subdepartmentName;
                if (!acc[key]) {
                    acc[key] = { subdepartmentName: key, courses: [] };
                }
                acc[key].courses.push(course);
                return acc;
            },
            {},
        ),
    );

    const subdeptEntries = $derived(
        Object.values(coursesBySubdept).sort((a, b) =>
            a.subdepartmentName.localeCompare(b.subdepartmentName),
        ),
    );
</script>

<svelte:head>
    <title>{instructor.fullName} - theCourseForum</title>
    <meta
        name="description"
        content="Instructor profile for {instructor.fullName} with ratings, difficulty, and GPA across all courses taught."
    />
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-8">
    <Breadcrumb items={breadcrumbItems} />

    <!-- Header -->
    <header class="mt-6">
        <h1 class="text-3xl font-bold text-[var(--fg)]">
            {instructor.fullName}
        </h1>
        {#if instructor.email}
            <p class="mt-1 text-[var(--fg-muted)]">{instructor.email}</p>
        {/if}
        <p class="mt-1 text-sm text-[var(--fg-subtle)]">
            {instructor.totalReviews}
            {instructor.totalReviews === 1 ? "review" : "reviews"} across {instructor
                .courses.length}
            {instructor.courses.length === 1 ? "course" : "courses"}
        </p>
    </header>

    <!-- Overall Stats -->
    <section class="mt-8" aria-label="Overall statistics">
        <StatsCardTrio
            rating={instructor.averageRating}
            difficulty={instructor.averageDifficulty}
            gpa={instructor.averageGpa}
        />
    </section>

    <!-- Per-Subdepartment Course Breakdown -->
    <section class="mt-10" aria-label="Courses by subject">
        <h2 class="text-xl font-semibold text-[var(--fg)]">Courses Taught</h2>

        {#each subdeptEntries as group (group.subdepartmentName)}
            <div class="mt-6">
                <h3 class="text-lg font-medium text-[var(--fg-muted)]">
                    {group.subdepartmentName}
                </h3>
                <ul class="mt-3 space-y-3">
                    {#each group.courses as course (course.courseId)}
                        <li>
                            <a
                                href={course.href}
                                class="block rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                            >
                                <div
                                    class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <span
                                            class="font-semibold text-[var(--fg)]"
                                        >
                                            {course.mnemonic}
                                            {course.number}
                                        </span>
                                        <span
                                            class="ml-2 text-[var(--fg-muted)]"
                                        >
                                            {course.title}
                                        </span>
                                    </div>
                                    <span
                                        class="text-sm text-[var(--fg-subtle)]"
                                    >
                                        {course.semesterLastTaught}
                                    </span>
                                </div>
                                <div class="mt-2 flex gap-4 text-sm">
                                    <span class="text-[var(--fg-subtle)]">
                                        Rating: {course.rating !== null
                                            ? course.rating.toFixed(1)
                                            : "N/A"}
                                    </span>
                                    <span class="text-[var(--fg-subtle)]">
                                        Difficulty: {course.difficulty !== null
                                            ? course.difficulty.toFixed(1)
                                            : "N/A"}
                                    </span>
                                    <span class="text-[var(--fg-subtle)]">
                                        GPA: {course.gpa !== null
                                            ? course.gpa.toFixed(2)
                                            : "N/A"}
                                    </span>
                                    <span class="text-[var(--fg-subtle)]">
                                        {course.reviewCount}
                                        {course.reviewCount === 1
                                            ? "review"
                                            : "reviews"}
                                    </span>
                                </div>
                            </a>
                        </li>
                    {/each}
                </ul>
            </div>
        {/each}
    </section>
</div>
