<script lang="ts">
    import {
        getRatingColorClass,
        getRatingQuality,
        type RatingScale,
    } from "$lib/utils/rating-colors";

    let {
        value = null,
        label,
        format = "decimal1",
        colorScale = "rating",
    }: {
        value: number | null;
        label: string;
        format: "decimal1" | "decimal2";
        colorScale: RatingScale;
    } = $props();

    let formattedValue = $derived(
        value === null
            ? "--"
            : format === "decimal1"
              ? value.toFixed(1)
              : value.toFixed(2),
    );

    let colorClass = $derived(getRatingColorClass(value, colorScale));
    let quality = $derived(getRatingQuality(value, colorScale));

    let bgClass = $derived.by(() => {
        switch (quality) {
            case "success":
                return "bg-green-500/10 dark:bg-green-500/15";
            case "warning":
                return "bg-yellow-500/10 dark:bg-yellow-500/15";
            case "danger":
                return "bg-red-500/10 dark:bg-red-500/15";
            default:
                return "bg-[var(--bg-muted)]";
        }
    });
</script>

<div
    class="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-center"
    role="group"
    aria-label="{label}: {formattedValue}"
>
    <span
        class="text-3xl font-bold tabular-nums sm:text-4xl {colorClass} inline-flex items-center justify-center rounded-xl px-3 py-1 {bgClass}"
    >
        {formattedValue}
    </span>
    <span class="text-sm font-medium text-[var(--fg-muted)]">
        {label}
    </span>
</div>
