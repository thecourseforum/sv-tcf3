<script lang="ts">
    let {
        options,
        selected,
        onSelect,
        buildHref,
    }: {
        options: [
            { label: string; value: string },
            { label: string; value: string },
        ];
        selected: string;
        onSelect?: (value: string) => void;
        /** Optional function to build an href for each option. When provided, renders as anchor links (real navigation) instead of buttons. */
        buildHref?: (value: string) => string;
    } = $props();
</script>

<div
    class="inline-flex items-center rounded-full bg-[var(--bg-muted)] p-0.5"
    role="radiogroup"
    aria-label="Time range"
>
    {#each options as option (option.value)}
        {#if buildHref}
            <a
                href={buildHref(option.value)}
                role="radio"
                aria-checked={selected === option.value}
                class="rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 no-underline
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-1
                    {selected === option.value
                    ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
            >
                {option.label}
            </a>
        {:else}
            <button
                type="button"
                role="radio"
                aria-checked={selected === option.value}
                class="rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-1
                    {selected === option.value
                    ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
                onclick={() => onSelect?.(option.value)}
            >
                {option.label}
            </button>
        {/if}
    {/each}
</div>
