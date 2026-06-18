<script lang="ts">
    import BrowseResultsList from "$lib/components/catalog/BrowseResultsList.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import RecencyToggle from "$lib/components/ui/RecencyToggle.svelte";
    import type { CourseCardProps } from "$lib/components/catalog/BrowseResultsList.svelte";

    let { data } = $props();

    let grouped = $derived.by(() => {
        const result: Record<
            string,
            { deptId: number; subdeptName: string; courses: CourseCardProps[] }
        > = {};
        for (const subdept of data.subdepartments) {
            result[subdept.mnemonic] = {
                deptId: data.department.id,
                subdeptName: `${subdept.mnemonic} - ${subdept.name}`,
                courses: subdept.courses.map((c) => ({
                    mnemonic: c.mnemonic,
                    number: String(c.number),
                    title: c.title,
                    semesterLastTaught: c.semesterLastTaught,
                    description: c.description,
                    averageRating: c.averageRating,
                    averageDifficulty: c.averageDifficulty,
                    averageGpa: c.averageGpa,
                    href: c.href,
                })),
            };
        }
        return result;
    });

    let breadcrumbItems = $derived([
        { label: data.department.schoolName, href: "/browse" },
        { label: data.department.name },
    ]);

    const recencyOptions = [
        { label: "Latest Semester", value: "true" },
        { label: "Last 5 Years", value: "false" },
    ] as [{ label: string; value: string }, { label: string; value: string }];

    let recencySelected = $derived(data.latest ? "true" : "false");

    function buildRecencyHref(value: string): string {
        return `/department/${data.department.id}?latest=${value}`;
    }

    let emptyDescription = $derived(
        data.latest
            ? "No courses are being offered this semester. Try viewing the last 5 years."
            : "Consider selecting a different department.",
    );
</script>

<svelte:head>
    <title>{data.department.name} | theCourseForum</title>
    <meta
        name="description"
        content="Browse {data.department
            .name} courses at UVA. View ratings, difficulty, and GPA across all subjects in this department."
    />
</svelte:head>

<div class="mx-auto flex w-full max-w-[80rem] flex-col gap-6 px-4 py-8">
    <Breadcrumb items={breadcrumbItems} />

    <div class="flex items-center justify-between">
        <h1 class="text-3xl font-normal text-[var(--fg)]">
            {data.department.name}
        </h1>
        <RecencyToggle
            options={recencyOptions}
            selected={recencySelected}
            buildHref={buildRecencyHref}
        />
    </div>

    <BrowseResultsList
        {grouped}
        total={data.total}
        pageObj={null}
        emptyTitle="No courses found"
        {emptyDescription}
        showGroupHeadings={true}
    />
</div>
