<script lang="ts">
    let {
        tabs,
        activeTab,
        onTabChange,
    }: {
        tabs: Array<{ id: string; label: string; count: number }>;
        activeTab: string;
        onTabChange?: (tabId: string) => void;
    } = $props();

    function handleClick(tabId: string) {
        if (tabId !== activeTab) {
            onTabChange?.(tabId);
        }
    }

    function handleKeydown(event: KeyboardEvent, index: number) {
        let nextIndex: number | null = null;
        if (event.key === "ArrowRight") {
            nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = tabs.length - 1;
        }
        if (nextIndex !== null) {
            event.preventDefault();
            const nextTab = tabs[nextIndex];
            onTabChange?.(nextTab.id);
            const el = (
                event.currentTarget as HTMLElement
            ).parentElement?.querySelectorAll<HTMLButtonElement>(
                '[role="tab"]',
            )[nextIndex];
            el?.focus();
        }
    }
</script>

<nav aria-label="Search result categories">
    <div
        role="tablist"
        aria-label="Search results"
        class="flex gap-1 border-b border-[var(--border)] overflow-x-auto"
    >
        {#each tabs as tab, i (tab.id)}
            <button
                role="tab"
                id="tab-{tab.id}"
                aria-selected={tab.id === activeTab}
                aria-controls="tabpanel-{tab.id}"
                tabindex={tab.id === activeTab ? 0 : -1}
                class="relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150
                    {tab.id === activeTab
                    ? 'text-[var(--primary)] dark:text-blue-400'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-muted)]'}
                    rounded-t focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                onclick={() => handleClick(tab.id)}
                onkeydown={(e) => handleKeydown(e, i)}
            >
                <span>{tab.label}</span>
                <span
                    class="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 text-xs font-medium rounded-full
                        {tab.id === activeTab
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                        : 'bg-[var(--bg-muted)] text-[var(--fg-muted)] dark:bg-stone-700 dark:text-stone-400'}"
                    aria-label="{tab.count} results"
                >
                    {tab.count.toLocaleString()}
                </span>
                {#if tab.id === activeTab}
                    <span
                        class="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)] dark:bg-blue-400 rounded-full"
                        aria-hidden="true"
                    ></span>
                {/if}
            </button>
        {/each}
    </div>
</nav>
