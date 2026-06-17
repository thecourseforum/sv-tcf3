<script lang="ts">
    import { getRatingColorClass } from "$lib/utils/rating-colors";

    let {
        value,
        label,
        format = "decimal1",
        colorScale = "rating",
        size = "md",
    }: {
        value: number | null;
        label: string;
        format?: "decimal1" | "decimal2";
        colorScale?: "rating" | "difficulty" | "gpa";
        size?: "sm" | "md";
    } = $props();

    let formattedValue = $derived(
        value === null
            ? "—"
            : format === "decimal2"
              ? value.toFixed(2)
              : value.toFixed(1),
    );

    let colorClass = $derived(getRatingColorClass(value, colorScale));

    let valueSizeClass = $derived(
        size === "sm" ? "text-base font-bold" : "text-xl font-bold",
    );

    let labelSizeClass = $derived(
        size === "sm"
            ? "text-[0.65rem] uppercase tracking-wide"
            : "text-xs uppercase tracking-wide",
    );
</script>

<div
    class="text-center px-3 py-2"
    role="group"
    aria-label="{label}: {formattedValue}"
>
    <div class="{valueSizeClass} {colorClass}">
        {formattedValue}
    </div>
    <div class="{labelSizeClass} text-[var(--fg-muted)]">{label}</div>
</div>
