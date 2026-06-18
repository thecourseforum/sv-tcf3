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
    class="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
>
    <!-- Header: title + toggle button (matches tcf2 grades-panel__header) -->
    <div class="mb-4 flex items-center justify-between">
        <h2 class="text-xl font-semibold text-[var(--fg)]">
            Grade Distribution
        </h2>
        <div>
            <button
                type="button"
                class="rounded-lg border border-[var(--border)] px-3 py-1 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                onclick={() =>
                    (viewModeOverride = viewMode === "pie" ? "bar" : "pie")}
            >
                {viewMode === "pie" ? "Bar" : "Pie"}
            </button>
        </div>
    </div>

    <!-- Chart container (flex-1 to fill available height, min 280px like tcf2) -->
    {#if isEmpty}
        <div
            class="flex flex-1 flex-col items-center justify-center"
            style="min-height: 200px;"
        >
            <svg
                class="mb-2 h-12 w-12 opacity-50 text-[var(--fg-muted)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
            >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 15h8"></path>
                <path d="M9 9h.01"></path>
                <path d="M15 9h.01"></path>
            </svg>
            <p class="text-sm text-[var(--fg-muted)]">
                No grade data available
            </p>
        </div>
    {:else if viewMode === "bar"}
        <!-- Bar chart -->
        <div
            class="flex-1 space-y-2"
            style="min-height: 280px;"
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
                        class="h-5 flex-1 overflow-hidden rounded bg-[var(--bg-muted)]"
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
            class="flex flex-1 flex-col items-center justify-center gap-4 sm:flex-row sm:items-start"
            style="min-height: 280px;"
        >
            <svg
                viewBox="0 0 100 100"
                class="h-44 w-44 shrink-0"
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

    <!-- Summary footer (matches tcf2 grades-panel__summary: 2-col grid with border-top) -->
    <div
        class="mt-4 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-4"
    >
        <div class="flex flex-col gap-1">
            <span class="text-xs uppercase tracking-wide text-[var(--fg-muted)]"
                >Average GPA</span
            >
            <span class="text-xl font-semibold {gpaColorClass}">
                {#if averageGpa !== null}
                    {averageGpa.toFixed(2)}
                {:else}
                    &mdash;
                {/if}
            </span>
        </div>
        <div class="flex flex-col gap-1">
            <span class="text-xs uppercase tracking-wide text-[var(--fg-muted)]"
                >Students Measured</span
            >
            <span class="text-xl font-semibold text-[var(--fg)]">
                {#if totalEnrolled !== null}
                    {totalEnrolled.toLocaleString()}
                {:else}
                    &mdash;
                {/if}
            </span>
        </div>
    </div>
</div>
