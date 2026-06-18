<script lang="ts">
    import SearchResultsTabs from "$lib/components/catalog/SearchResultsTabs.svelte";
    import CourseCard from "$lib/components/catalog/CourseCard.svelte";
    import InstructorCard from "$lib/components/catalog/InstructorCard.svelte";
    import DepartmentCard from "$lib/components/catalog/DepartmentCard.svelte";

    let { data } = $props();

    let activeTab = $state("courses");

    let tabs = $derived([
        { id: "courses", label: "Courses", count: data.results.courses.length },
        {
            id: "instructors",
            label: "Instructors",
            count: data.results.instructors.length,
        },
        {
            id: "departments",
            label: "Departments",
            count: data.results.subdepartments.length,
        },
    ]);

    let totalResults = $derived(
        data.results.courses.length +
            data.results.instructors.length +
            data.results.subdepartments.length,
    );

    function handleTabChange(tabId: string) {
        activeTab = tabId;
    }
</script>

<svelte:head>
    <title>{data.q ? `Search: ${data.q}` : "Search"} | theCourseForum</title>
    <meta
        name="description"
        content={data.q
            ? `Search results for "${data.q}" — courses, instructors, and departments.`
            : "Search courses, instructors, and departments at UVA."}
    />
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <div class="mb-6">
        <h1 class="text-2xl font-bold text-[var(--fg)]">
            {#if data.q}
                Search results for
                <span class="text-[var(--primary)]">"{data.q}"</span>
            {:else}
                Search
            {/if}
        </h1>
        {#if data.q && totalResults > 0}
            <p class="mt-1 text-sm text-[var(--fg-muted)]">
                {totalResults} result{totalResults === 1 ? "" : "s"} found
            </p>
        {/if}
    </div>

    {#if data.q}
        <SearchResultsTabs {tabs} {activeTab} onTabChange={handleTabChange} />

        <div
            class="mt-6"
            role="tabpanel"
            id="tabpanel-{activeTab}"
            aria-labelledby="tab-{activeTab}"
        >
            {#if activeTab === "courses"}
                {#if data.results.courses.length > 0}
                    <div class="flex flex-col gap-4">
                        {#each data.results.courses as course (course.id)}
                            <CourseCard
                                mnemonic={course.mnemonic}
                                number={String(course.number)}
                                title={course.title}
                                semesterLastTaught={null}
                                description={null}
                                averageRating={course.averageRating}
                                averageDifficulty={course.averageDifficulty}
                                averageGpa={course.averageGpa}
                                href={course.href}
                            />
                        {/each}
                    </div>
                {:else}
                    <p class="py-12 text-center text-[var(--fg-muted)]">
                        No courses found for "{data.q}".
                    </p>
                {/if}
            {:else if activeTab === "instructors"}
                {#if data.results.instructors.length > 0}
                    <div class="flex flex-col gap-4">
                        {#each data.results.instructors as instructor (instructor.id)}
                            <InstructorCard
                                instructorId={instructor.id}
                                courseId={0}
                                fullName={instructor.fullName}
                                semesterLastTaught=""
                                times={null}
                                rating={instructor.averageRating}
                                difficulty={instructor.averageDifficulty}
                                gpa={instructor.averageGpa}
                                href={instructor.href}
                            />
                        {/each}
                    </div>
                {:else}
                    <p class="py-12 text-center text-[var(--fg-muted)]">
                        No instructors found for "{data.q}".
                    </p>
                {/if}
            {:else if activeTab === "departments"}
                {#if data.results.subdepartments.length > 0}
                    <div
                        class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {#each data.results.subdepartments as dept (dept.id)}
                            <DepartmentCard
                                name="{dept.mnemonic} — {dept.name}"
                                href={dept.href}
                            />
                        {/each}
                    </div>
                {:else}
                    <p class="py-12 text-center text-[var(--fg-muted)]">
                        No departments found for "{data.q}".
                    </p>
                {/if}
            {/if}
        </div>
    {:else}
        <p class="py-12 text-center text-[var(--fg-muted)]">
            Enter a search term to find courses, instructors, and departments.
        </p>
    {/if}
</div>
