<script lang="ts">
    import type { Snippet } from "svelte";

    let {
        title,
        subtitle,
        contentSlot,
    }: {
        title: string;
        subtitle: string;
        contentSlot: Snippet;
    } = $props();
</script>

<article class="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-8">
        <h1 class="text-3xl font-bold text-[var(--fg)]">{title}</h1>
        <p class="mt-2 text-sm text-[var(--fg-muted)]">{subtitle}</p>
    </header>

    <section
        class="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-sm sm:p-8"
    >
        <div
            class="prose prose-sm max-w-none text-[var(--fg)] [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-[var(--fg)] [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-base [&_h3]:font-medium [&_h3]:text-[var(--fg)] [&_h3]:mt-4 [&_h3]:mb-2 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-[var(--fg-muted)] [&_p]:mb-4 [&_ul]:text-sm [&_ul]:text-[var(--fg-muted)] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_a]:text-[var(--primary)] [&_a]:underline [&_a]:hover:opacity-80 [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-[var(--ring)] [&_a]:focus-visible:ring-offset-2 [&_a]:rounded-sm"
        >
            {@render contentSlot()}
        </div>
    </section>
</article>
