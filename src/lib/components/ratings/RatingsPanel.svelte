<script lang="ts">
    import RatingBar from "$lib/components/ratings/RatingBar.svelte";
    import { getRatingQuality } from "$lib/utils/rating-colors";

    let {
        instructor,
        enjoyability,
        difficulty,
        recommendability,
        amountReading,
        amountWriting,
        amountGroup,
        amountHomework,
        totalHours,
    }: {
        instructor: number | null;
        enjoyability: number | null;
        difficulty: number | null;
        recommendability: number | null;
        amountReading: number | null;
        amountWriting: number | null;
        amountGroup: number | null;
        amountHomework: number | null;
        totalHours: number | null;
    } = $props();

    function ratingVariant(
        value: number | null,
        scale: "rating" | "difficulty" | "gpa",
    ): "success" | "warning" | "danger" {
        const quality = getRatingQuality(value, scale);
        return quality ?? "warning";
    }

    let hasCoreRatings = $derived(
        instructor !== null ||
            enjoyability !== null ||
            difficulty !== null ||
            recommendability !== null,
    );

    let hasWorkload = $derived(
        amountReading !== null ||
            amountWriting !== null ||
            amountGroup !== null ||
            amountHomework !== null,
    );
</script>

<div class="flex flex-col gap-5" role="region" aria-label="Ratings breakdown">
    <!-- Core Ratings Section -->
    <section class="flex flex-col gap-2.5" aria-label="Core ratings">
        <h3
            class="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Ratings
        </h3>
        <RatingBar
            label="Instructor"
            value={instructor}
            max={5}
            colorVariant={ratingVariant(instructor, "rating")}
        />
        <RatingBar
            label="Enjoyability"
            value={enjoyability}
            max={5}
            colorVariant={ratingVariant(enjoyability, "rating")}
        />
        <RatingBar
            label="Difficulty"
            value={difficulty}
            max={5}
            colorVariant={ratingVariant(difficulty, "difficulty")}
        />
        <RatingBar
            label="Recommendability"
            value={recommendability}
            max={5}
            colorVariant={ratingVariant(recommendability, "rating")}
        />
    </section>

    <!-- Workload Section -->
    <section class="flex flex-col gap-2.5" aria-label="Workload">
        <h3
            class="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Workload
        </h3>
        <RatingBar
            label="Reading"
            value={amountReading}
            max={5}
            colorVariant={ratingVariant(amountReading, "difficulty")}
            compact
        />
        <RatingBar
            label="Writing"
            value={amountWriting}
            max={5}
            colorVariant={ratingVariant(amountWriting, "difficulty")}
            compact
        />
        <RatingBar
            label="Group Work"
            value={amountGroup}
            max={5}
            colorVariant={ratingVariant(amountGroup, "difficulty")}
            compact
        />
        <RatingBar
            label="Homework"
            value={amountHomework}
            max={5}
            colorVariant={ratingVariant(amountHomework, "difficulty")}
            compact
        />
    </section>

    <!-- Total Hours Section -->
    <section class="flex flex-col gap-2.5" aria-label="Total hours per week">
        <h3
            class="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Total Hours / Week
        </h3>
        <RatingBar
            label="Hours"
            value={totalHours}
            max={40}
            colorVariant={ratingVariant(totalHours, "difficulty")}
            showBar={false}
        />
    </section>
</div>
