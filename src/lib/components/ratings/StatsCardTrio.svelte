<script lang="ts">
    import StatsCard from "./StatsCard.svelte";

    let {
        rating = null,
        difficulty = null,
        gpa = null,
    }: {
        rating: number | null;
        difficulty: number | null;
        gpa: number | null;
    } = $props();
</script>

<div
    class="grid grid-cols-1 gap-4 sm:grid-cols-3"
    role="group"
    aria-label="Course statistics"
>
    <StatsCard
        value={rating}
        label="Rating"
        format="decimal1"
        colorScale="rating"
    />
    <StatsCard
        value={difficulty}
        label="Difficulty"
        format="decimal1"
        colorScale="difficulty"
    />
    <StatsCard
        value={gpa}
        label="Average GPA"
        format="decimal2"
        colorScale="gpa"
    />
</div>
