<script lang="ts">
    import { untrack } from "svelte";
    import { ChevronDown } from "@lucide/svelte";
    import DepartmentCard from "./DepartmentCard.svelte";

    let {
        id,
        name,
        departmentCount,
        departments,
        defaultOpen = false,
    }: {
        id: number;
        name: string;
        departmentCount: number;
        departments: Array<{ name: string; href: string }>;
        defaultOpen?: boolean;
    } = $props();

    let open = $state(untrack(() => defaultOpen));

    function toggle() {
        open = !open;
    }
</script>

<section
    aria-labelledby="school-{id}-heading"
    class="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]"
>
    <button
        id="school-{id}-heading"
        type="button"
        aria-expanded={open}
        aria-controls="school-{id}-content"
        onclick={toggle}
        class="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-5 py-4 text-left transition-colors duration-150 hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
    >
        <div class="flex-1">
            <h3 class="text-base font-semibold text-[var(--fg)]">{name}</h3>
            <p class="mt-0.5 text-xs text-[var(--fg-muted)]">
                {departmentCount} department{departmentCount === 1 ? "" : "s"}
            </p>
        </div>
        <ChevronDown
            class="h-5 w-5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 motion-reduce:transition-none {open
                ? 'rotate-180'
                : ''}"
            aria-hidden="true"
        />
    </button>

    {#if open}
        <div
            id="school-{id}-content"
            role="region"
            aria-labelledby="school-{id}-heading"
            class="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3"
        >
            {#each departments as dept (dept.href)}
                <DepartmentCard name={dept.name} href={dept.href} />
            {/each}
        </div>
    {/if}
</section>
