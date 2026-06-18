<script lang="ts">
    import RatingStatTrio from "$lib/components/ratings/RatingStatTrio.svelte";

    let {
        mnemonic,
        number,
        title,
        semesterLastTaught,
        description,
        averageRating,
        averageDifficulty,
        averageGpa,
        href,
    }: {
        mnemonic: string;
        number: string;
        title: string;
        semesterLastTaught: string | null;
        description: string | null;
        averageRating: number | null;
        averageDifficulty: number | null;
        averageGpa: number | null;
        href: string;
    } = $props();

    let courseCode = $derived(`${mnemonic} ${number}`);
</script>

<a
    {href}
    class="group flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-inherit no-underline transition-[border-color,box-shadow] duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 md:flex-row md:items-center md:gap-6"
    aria-label="{courseCode} — {title}"
>
    <div class="flex min-w-0 flex-1 flex-col gap-1">
        <div class="flex flex-wrap items-baseline gap-2">
            <span class="text-sm font-semibold text-[var(--primary)]"
                >{courseCode}</span
            >
            {#if semesterLastTaught}
                <span class="text-xs text-[var(--fg-muted)]"
                    >{semesterLastTaught}</span
                >
            {/if}
        </div>
        <h3 class="text-base font-medium text-[var(--fg)]">{title}</h3>
        {#if description}
            <p class="line-clamp-2 text-sm text-[var(--fg-muted)]">
                {description}
            </p>
        {/if}
    </div>

    <div class="shrink-0 self-center">
        <RatingStatTrio
            rating={averageRating}
            difficulty={averageDifficulty}
            gpa={averageGpa}
        />
    </div>
</a>
