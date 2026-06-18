<script lang="ts">
    import AboutTabs from "$lib/components/about/AboutTabs.svelte";
    import MemberCard from "$lib/components/about/MemberCard.svelte";

    export interface MemberInfo {
        name: string;
        initials: string;
        imgSrc?: string;
        role?: string;
        classYear?: string;
        githubUsername?: string;
    }

    let {
        executiveTeam = [],
        engineeringTeam = [],
        designTeam = [],
        marketingTeam = [],
        founders = [],
        contributors = [],
    }: {
        executiveTeam: MemberInfo[];
        engineeringTeam: MemberInfo[];
        designTeam: MemberInfo[];
        marketingTeam: MemberInfo[];
        founders: MemberInfo[];
        contributors: Array<{ group_name: string; members: MemberInfo[] }>;
    } = $props();

    let activeTab = $state<"history" | "team" | "contributors" | "sponsors">(
        "team",
    );

    function handleTabChange(tab: string) {
        activeTab = tab as typeof activeTab;
    }

    const teamSections = $derived([
        { title: "Executive Team", members: executiveTeam },
        { title: "Engineering", members: engineeringTeam },
        { title: "Design", members: designTeam },
        { title: "Marketing", members: marketingTeam },
    ]);
</script>

<div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Hero -->
    <header class="mb-8 text-center">
        <h1 class="text-3xl font-bold text-[var(--fg)] sm:text-4xl">
            About theCourseForum
        </h1>
        <p class="mt-2 text-base text-[var(--fg-muted)]">
            Built by students, for students at the University of Virginia.
        </p>
    </header>

    <!-- Tabs -->
    <div class="mb-8">
        <AboutTabs {activeTab} onTabChange={handleTabChange} />
    </div>

    <!-- Tab Panels -->
    <div>
        <!-- History Panel -->
        <section
            id="panel-history"
            role="tabpanel"
            aria-labelledby="tab-history"
            hidden={activeTab !== "history"}
        >
            <div
                class="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8"
            >
                <h2 class="mb-4 text-2xl font-semibold text-[var(--fg)]">
                    Our History
                </h2>
                <div
                    class="space-y-4 text-sm leading-relaxed text-[var(--fg-muted)]"
                >
                    <p>
                        theCourseForum was founded in 2004 by University of
                        Virginia students who wanted a better way to share
                        course information and help fellow Wahoos make informed
                        decisions about their classes.
                    </p>
                    <p>
                        Over the years, the platform has grown from a simple
                        review site into a comprehensive academic resource used
                        by thousands of UVA students each semester.
                    </p>
                    <p>
                        Today, theCourseForum continues to be maintained and
                        improved by dedicated student volunteers who believe in
                        the power of shared knowledge.
                    </p>
                </div>

                {#if founders.length > 0}
                    <h3
                        class="mb-4 mt-8 text-lg font-semibold text-[var(--fg)]"
                    >
                        Founders
                    </h3>
                    <div
                        class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                    >
                        {#each founders as member (member.name)}
                            <MemberCard {...member} />
                        {/each}
                    </div>
                {/if}
            </div>
        </section>

        <!-- Team Panel -->
        <section
            id="panel-team"
            role="tabpanel"
            aria-labelledby="tab-team"
            hidden={activeTab !== "team"}
        >
            <div class="space-y-8">
                {#each teamSections as section (section.title)}
                    {#if section.members.length > 0}
                        <div>
                            <h2
                                class="mb-4 text-xl font-semibold text-[var(--fg)]"
                            >
                                {section.title}
                            </h2>
                            <div
                                class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                            >
                                {#each section.members as member (member.name)}
                                    <MemberCard {...member} />
                                {/each}
                            </div>
                        </div>
                    {/if}
                {/each}
            </div>
        </section>

        <!-- Contributors Panel -->
        <section
            id="panel-contributors"
            role="tabpanel"
            aria-labelledby="tab-contributors"
            hidden={activeTab !== "contributors"}
        >
            {#if contributors.length > 0}
                <div class="space-y-8">
                    {#each contributors as group (group.group_name)}
                        <div>
                            <h2
                                class="mb-4 text-xl font-semibold text-[var(--fg)]"
                            >
                                {group.group_name}
                            </h2>
                            <div
                                class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                            >
                                {#each group.members as member (member.name)}
                                    <MemberCard {...member} />
                                {/each}
                            </div>
                        </div>
                    {/each}
                </div>
            {:else}
                <div
                    class="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 text-center"
                >
                    <p class="text-sm text-[var(--fg-muted)]">
                        No contributors to display yet.
                    </p>
                </div>
            {/if}
        </section>

        <!-- Sponsors Panel -->
        <section
            id="panel-sponsors"
            role="tabpanel"
            aria-labelledby="tab-sponsors"
            hidden={activeTab !== "sponsors"}
        >
            <div
                class="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8 text-center"
            >
                <h2 class="mb-4 text-2xl font-semibold text-[var(--fg)]">
                    Our Sponsors
                </h2>
                <p class="text-sm text-[var(--fg-muted)]">
                    theCourseForum is made possible by generous support from our
                    sponsors. If you or your organization is interested in
                    sponsoring, please reach out.
                </p>
            </div>
        </section>
    </div>
</div>
