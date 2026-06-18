<script lang="ts">
    import BrowseResultsList from "$lib/components/catalog/BrowseResultsList.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";

    let { data } = $props();

    let grouped = $derived(
        data.courses.items.length > 0
            ? {
                  [data.mnemonic]: {
                      deptId: 0,
                      subdeptName: `${data.mnemonic} - ${data.subdepartmentName}`,
                      courses: data.courses.items.map((c) => ({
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
                  },
              }
            : {},
    );

    let pageObj = $derived(
        data.courses.totalPages > 1
            ? {
                  currentPage: data.courses.page,
                  totalPages: data.courses.totalPages,
                  baseHref: `/${data.mnemonic}`,
              }
            : null,
    );

    let breadcrumbItems = $derived([
        { label: "Browse", href: "/browse" },
        { label: `${data.mnemonic} - ${data.subdepartmentName}` },
    ]);
</script>

<svelte:head>
    <title>{data.mnemonic} - {data.subdepartmentName} | theCourseForum</title>
    <meta
        name="description"
        content="Browse {data.subdepartmentName} ({data.mnemonic}) courses at UVA. View ratings, difficulty, and GPA for all {data.mnemonic} courses."
    />
</svelte:head>

<div class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
    <Breadcrumb items={breadcrumbItems} />

    <header class="flex flex-col gap-1">
        <h1 class="text-2xl font-bold text-[var(--fg)]">
            {data.mnemonic} - {data.subdepartmentName}
        </h1>
        <p class="text-sm text-[var(--fg-muted)]">
            {data.courses.total} course{data.courses.total === 1 ? "" : "s"} in {data.subdepartmentName}
        </p>
    </header>

    <BrowseResultsList
        {grouped}
        total={data.courses.total}
        {pageObj}
        emptyTitle="No courses found"
        emptyDescription="There are no courses listed for this subject."
    />
</div>
