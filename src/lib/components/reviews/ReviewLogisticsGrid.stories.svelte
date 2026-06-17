<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import ReviewLogisticsGrid from "./ReviewLogisticsGrid.svelte";

    type Props = ComponentProps<typeof ReviewLogisticsGrid>;

    const { Story } = defineMeta({
        title: "reviews/ReviewLogisticsGrid",
        component: ReviewLogisticsGrid,
        tags: ["autodocs"],
    });

    const semesters = [
        { id: "fall-2025", label: "Fall 2025" },
        { id: "spring-2025", label: "Spring 2025" },
        { id: "fall-2024", label: "Fall 2024" },
        { id: "spring-2024", label: "Spring 2024" },
    ];

    const instructors = [
        { id: "1", name: "Dr. Jane Smith" },
        { id: "2", name: "Prof. John Doe" },
        { id: "3", name: "Dr. Alice Johnson" },
    ];
</script>

<Story name="Disabled">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                disabled={true}
            />
        </div>
    {/snippet}
</Story>

<Story name="SemesterReady">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                selectedSemester="fall-2025"
            />
        </div>
    {/snippet}
</Story>

<Story name="InstructorLoading">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <p class="mb-2 text-xs text-[var(--fg-muted)]">
                Semester selected; instructors are loading (no instructors prop
                yet).
            </p>
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                selectedSemester="fall-2025"
                instructors={undefined}
            />
        </div>
    {/snippet}
</Story>

<Story name="InstructorReady">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                {instructors}
                selectedSemester="fall-2025"
                selectedInstructor="2"
            />
        </div>
    {/snippet}
</Story>

<Story name="InstructorError">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                {instructors}
                selectedSemester="fall-2025"
                error="Could not load instructors. Please try again."
            />
        </div>
    {/snippet}
</Story>

<Story name="ClubModeComplete">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <p class="mb-2 text-xs text-[var(--fg-muted)]">
                Club mode hides the instructor field entirely.
            </p>
            <ReviewLogisticsGrid
                {...args}
                mode="club"
                {semesters}
                selectedSemester="spring-2025"
            />
        </div>
    {/snippet}
</Story>
