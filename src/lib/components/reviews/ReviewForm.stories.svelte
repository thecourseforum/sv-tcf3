<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import ReviewForm from "./ReviewForm.svelte";

    type Props = ComponentProps<typeof ReviewForm>;

    const { Story } = defineMeta({
        title: "reviews/ReviewForm",
        component: ReviewForm,
        tags: ["autodocs"],
    });

    const mockSemesters = [
        { id: "fall-2025", label: "Fall 2025" },
        { id: "spring-2025", label: "Spring 2025" },
        { id: "fall-2024", label: "Fall 2024" },
    ];

    const mockInstructors = [
        { id: "1", name: "Dr. Jane Smith" },
        { id: "2", name: "Prof. John Doe" },
        { id: "3", name: "Dr. Alice Johnson" },
    ];

    const mockCourse = {
        id: "cs-2150",
        mnemonic: "CS",
        number: "2150",
        title: "Program and Data Representation",
    };

    const mockClub = {
        id: "club-42",
        name: "Hoos Coding",
    };

    const baseUrls = {
        semestersUrl: "/api/semesters",
        instructorsUrl: "/api/instructors",
        duplicateCheckUrl: "/api/duplicate-check",
        zeroHoursCheckUrl: "/api/zero-hours-check",
        submitUrl: "/api/reviews",
    };
</script>

<Story name="InitialLocked">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm {...args} mode="course" {...baseUrls} />
        </div>
    {/snippet}
</Story>

<Story name="CoursePreselected">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                {...baseUrls}
            />
        </div>
    {/snippet}
</Story>

<Story name="FullyUnlocked">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                initialInstructor={{ id: "2", name: "Prof. John Doe" }}
                {...baseUrls}
            />
        </div>
    {/snippet}
</Story>

<Story name="ClubMode">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="club"
                initialClub={mockClub}
                initialSemester={{ id: "spring-2025", label: "Spring 2025" }}
                {...baseUrls}
            />
        </div>
    {/snippet}
</Story>

<Story name="Submitting">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                initialInstructor={{ id: "1", name: "Dr. Jane Smith" }}
                {...baseUrls}
                onSubmit={() => {
                    // Simulates submit in progress - button will show loading
                }}
            />
        </div>
    {/snippet}
</Story>

<Story name="DuplicateWarningModal">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                initialInstructor={{ id: "2", name: "Prof. John Doe" }}
                {...baseUrls}
            />
            <p class="mt-4 text-xs text-[var(--fg-muted)]">
                Note: The duplicate warning appears when the component's
                setDuplicateWarning method is called externally after a
                duplicate check.
            </p>
        </div>
    {/snippet}
</Story>

<Story name="ValidationError">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                {...baseUrls}
            />
            <p class="mt-4 text-xs text-[var(--fg-muted)]">
                Click "Submit Review" without completing logistics/ratings to
                see validation errors.
            </p>
        </div>
    {/snippet}
</Story>
