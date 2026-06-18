<script lang="ts">
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import RecencyToggle from "$lib/components/ui/RecencyToggle.svelte";
    import InstructorCard from "$lib/components/catalog/InstructorCard.svelte";

    let { data } = $props();

    const course = $derived(data.course);
    const instructors = $derived(data.instructors);
    const disciplines = $derived(data.disciplines);
    const prerequisites = $derived(data.prerequisites);

    // 3-level breadcrumb: School -> /browse, Dept -> /{mnemonic}, Course (current)
    const breadcrumbItems = $derived([
        {
            label: course.school.name,
            href: "/browse",
        },
        {
            label: course.department.name,
            href: `/${course.mnemonic}`,
        },
        { label: `${course.mnemonic} ${course.number}` },
    ]);

    // RecencyToggle options
    const recencyOptions: [
        { label: string; value: string },
        { label: string; value: string },
    ] = $derived([
        { label: data.latestSemesterLabel, value: "true" },
        { label: "Last 5 Years", value: "false" },
    ]);

    function buildRecencyHref(value: string): string {
        return `/${course.mnemonic}/${course.number}?latest=${value}`;
    }
</script>

<svelte:head>
    <title>{course.mnemonic} {course.number} | theCourseForum</title>
    <meta
        name="description"
        content="{course.mnemonic} {course.number} - {course.title}. Read reviews, see grade distributions, and find instructors."
    />
</svelte:head>

<div class="mx-auto max-w-[80rem] px-4 py-6 sm:px-6 lg:px-8">
    <!-- Breadcrumb -->
    <Breadcrumb items={breadcrumbItems} />

    <!-- Course Header -->
    <header class="mt-6">
        <h1 class="text-3xl font-normal text-[var(--primary)] sm:text-4xl">
            {course.mnemonic}
            {course.number}
        </h1>
        <p class="mt-1 text-lg text-[var(--fg-muted)]">
            {course.title}
        </p>
    </header>

    <!-- Course Description -->
    {#if course.description}
        <section
            class="mt-8 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
            aria-label="Course description"
        >
            <h2 class="text-lg font-semibold text-[var(--fg)]">
                Course Description
            </h2>

            {#if prerequisites || disciplines.length > 0}
                <div class="mt-3 flex flex-col gap-3">
                    {#if prerequisites}
                        <div>
                            <span class="text-sm font-medium text-[var(--fg)]"
                                >Prerequisites</span
                            >
                            <p class="text-sm text-[var(--fg-muted)]">
                                {prerequisites}
                            </p>
                        </div>
                    {/if}
                    {#if disciplines.length > 0}
                        <div>
                            <span class="text-sm font-medium text-[var(--fg)]"
                                >Disciplines</span
                            >
                            <p class="text-sm text-[var(--fg-muted)]">
                                {disciplines.join(", ")}
                            </p>
                        </div>
                    {/if}
                </div>
            {/if}

            <p class="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                {course.description}
            </p>
        </section>
    {/if}

    <!-- Instructors -->
    <section class="mt-8" aria-label="Instructors">
        <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-[var(--fg)]">Instructors</h2>
            <RecencyToggle
                options={recencyOptions}
                selected={data.latestOnly ? "true" : "false"}
                buildHref={buildRecencyHref}
            />
        </div>

        {#if instructors.length > 0}
            <div class="mt-3 grid gap-3">
                {#each instructors as instructor (instructor.instructorId)}
                    <InstructorCard
                        instructorId={instructor.instructorId}
                        courseId={course.id}
                        fullName={instructor.fullName}
                        semesterLastTaught={instructor.semesterLastTaught}
                        times={instructor.sectionTimes
                            ? {
                                  "": instructor.sectionTimes
                                      .split(",")
                                      .map((t) => t.trim())
                                      .filter(Boolean),
                              }
                            : null}
                        rating={instructor.rating}
                        difficulty={instructor.difficulty}
                        gpa={instructor.gpa}
                        href={`/${course.mnemonic}/${course.number}/${instructor.instructorId}`}
                    />
                {/each}
            </div>
        {:else}
            <div
                class="mt-6 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-8 text-center"
            >
                <h3 class="text-base font-semibold text-[var(--fg)]">
                    No instructors this semester
                </h3>
                <p class="mt-1 text-sm text-[var(--fg-muted)]">
                    This course isn't being taught this semester. Try viewing
                    the last 5 years.
                </p>
            </div>
        {/if}
    </section>
</div>
