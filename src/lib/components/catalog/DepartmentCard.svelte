<script lang="ts">
    import { ArrowRight } from "@lucide/svelte";

    let {
        name,
        href,
    }: {
        name: string;
        href: string;
    } = $props();
</script>

<a
    {href}
    class="group flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 text-inherit no-underline transition-all duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
>
    <span class="flex-1 text-sm font-medium text-[var(--fg)]">{name}</span>
    <ArrowRight
        class="h-4 w-4 shrink-0 text-[var(--fg-subtle)] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 motion-reduce:transition-none"
        aria-hidden="true"
    />
</a>
