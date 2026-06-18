<script lang="ts">
    import { getRatingColorClass } from "$lib/utils/rating-colors";

    let {
        grades,
        averageGpa,
        totalEnrolled,
        initialView = "bar",
    }: {
        grades: {
            a_plus: number;
            a: number;
            a_minus: number;
            b_plus: number;
            b: number;
            b_minus: number;
            c_plus: number;
            c: number;
            c_minus: number;
            dfw: number;
        };
        averageGpa: number | null;
        totalEnrolled: number | null;
        initialView?: "pie" | "bar";
    } = $props();

    let viewModeOverride: "pie" | "bar" | null = $state(null);
    const viewMode = $derived(viewModeOverride ?? initialView);

    const gradeEntries = $derived([
        { label: "A+", value: grades.a_plus, color: "#16a34a" },
        { label: "A", value: grades.a, color: "#22c55e" },
        { label: "A-", value: grades.a_minus, color: "#4ade80" },
        { label: "B+", value: grades.b_plus, color: "#3b82f6" },
        { label: "B", value: grades.b, color: "#60a5fa" },
        { label: "B-", value: grades.b_minus, color: "#93c5fd" },
        { label: "C+", value: grades.c_plus, color: "#eab308" },
        { label: "C", value: grades.c, color: "#facc15" },
        { label: "C-", value: grades.c_minus, color: "#fde047" },
        { label: "DFW", value: grades.dfw, color: "#ef4444" },
    ] as const);

    const total = $derived(gradeEntries.reduce((sum, e) => sum + e.value, 0));
    const maxValue = $derived(Math.max(...gradeEntries.map((e) => e.value), 1));
    const isEmpty = $derived(total === 0);

    const gpaColorClass = $derived(getRatingColorClass(averageGpa, "gpa"));

    // Pie chart arc calculations
    function polarToCartesian(
        cx: number,
        cy: number,
        r: number,
        angle: number,
    ) {
        const rad = ((angle - 90) * Math.PI) / 180;
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function describeArc(
        cx: number,
        cy: number,
        r: number,
        startAngle: number,
        endAngle: number,
    ) {
        const start = polarToCartesian(cx, cy, r, endAngle);
        const end = polarToCartesian(cx, cy, r, startAngle);
        const largeArc = endAngle - startAngle > 180 ? 1 : 0;
        return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
    }

    const pieSlices = $derived.by(() => {
        if (total === 0) return [];
        let currentAngle = 0;
        return gradeEntries
            .filter((e) => e.value > 0)
            .map((entry) => {
                const sliceAngle = (entry.value / total) * 360;
                const startAngle = currentAngle;
                currentAngle += sliceAngle;
                return {
                    ...entry,
                    path: describeArc(
                        50,
                        50,
                        45,
                        startAngle,
                        startAngle + sliceAngle,
                    ),
                    percentage: ((entry.value / total) * 100).toFixed(1),
                };
            });
    });
</script>

<div
    class="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
>
    <!-- Header -->
    <div class="mb-4 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-[var(--fg)]">
            Grade Distribution
        </h3>
        <div class="flex items-center gap-2">
            <button
                type="button"
                class="rounded px-2 py-1 text-xs font-medium transition-colors {viewMode ===
                'bar'
                    ? 'bg-[var(--bg-muted)] text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
                onclick={() => (viewModeOverride = "bar")}
                aria-pressed={viewMode === "bar"}
            >
                Bar
            </button>
            <button
                type="button"
                class="rounded px-2 py-1 text-xs font-medium transition-colors {viewMode ===
                'pie'
                    ? 'bg-[var(--bg-muted)] text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
                onclick={() => (viewModeOverride = "pie")}
                aria-pressed={viewMode === "pie"}
            >
                Pie
            </button>
        </div>
    </div>

    <!-- Summary row -->
    <div class="mb-4 flex items-center gap-4 text-sm">
        {#if averageGpa !== null}
            <span class="text-[var(--fg-muted)]">
                Avg GPA: <span class="font-semibold {gpaColorClass}"
                    >{averageGpa.toFixed(2)}</span
                >
            </span>
        {/if}
        {#if totalEnrolled !== null}
            <span class="text-[var(--fg-muted)]">
                Enrolled: <span class="font-semibold text-[var(--fg)]"
                    >{totalEnrolled.toLocaleString()}</span
                >
            </span>
        {/if}
    </div>

    {#if isEmpty}
        <div class="flex h-40 items-center justify-center">
            <p class="text-sm text-[var(--fg-subtle)]">
                No grade data available
            </p>
        </div>
    {:else if viewMode === "bar"}
        <!-- Bar chart -->
        <div
            class="space-y-2"
            role="img"
            aria-label="Grade distribution bar chart"
        >
            {#each gradeEntries as entry}
                <div class="flex items-center gap-2">
                    <span
                        class="w-7 text-right text-xs font-medium text-[var(--fg-muted)]"
                        >{entry.label}</span
                    >
                    <div
                        class="flex-1 h-5 rounded bg-[var(--bg-muted)] overflow-hidden"
                    >
                        <div
                            class="h-full rounded transition-all duration-300"
                            style="width: {(entry.value / maxValue) *
                                100}%; background-color: {entry.color};"
                        ></div>
                    </div>
                    <span
                        class="w-8 text-right text-xs tabular-nums text-[var(--fg-muted)]"
                        >{entry.value}</span
                    >
                </div>
            {/each}
        </div>
    {:else}
        <!-- Pie chart -->
        <div
            class="flex flex-col items-center gap-4 sm:flex-row sm:items-start"
        >
            <svg
                viewBox="0 0 100 100"
                class="h-40 w-40 shrink-0"
                role="img"
                aria-label="Grade distribution pie chart"
            >
                {#each pieSlices as slice}
                    <path
                        d={slice.path}
                        fill={slice.color}
                        stroke="var(--bg-elevated)"
                        stroke-width="0.5"
                    >
                        <title
                            >{slice.label}: {slice.value} ({slice.percentage}%)</title
                        >
                    </path>
                {/each}
            </svg>
            <!-- Legend -->
            <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {#each gradeEntries.filter((e) => e.value > 0) as entry}
                    <div class="flex items-center gap-1.5">
                        <span
                            class="inline-block h-2.5 w-2.5 rounded-sm"
                            style="background-color: {entry.color};"
                        ></span>
                        <span class="text-[var(--fg-muted)]">{entry.label}</span
                        >
                        <span class="tabular-nums text-[var(--fg)]"
                            >{entry.value}</span
                        >
                    </div>
                {/each}
            </div>
        </div>
    {/if}
</div>
