<script lang="ts">
    import Button from "$lib/components/ui/Button.svelte";
    import ReviewLogisticsGrid from "./ReviewLogisticsGrid.svelte";
    import ReviewRatingGroup from "./ReviewRatingGroup.svelte";
    import ReviewWorkloadField from "./ReviewWorkloadField.svelte";

    export interface CourseRef {
        id: string;
        mnemonic: string;
        number: string;
        title: string;
    }

    export interface ClubRef {
        id: string;
        name: string;
    }

    export interface SemesterRef {
        id: string;
        label: string;
    }

    export interface InstructorRef {
        id: string;
        name: string;
    }

    let {
        mode = "course",
        initialCourse = undefined,
        initialClub = undefined,
        initialSemester = undefined,
        initialInstructor = undefined,
        semestersUrl,
        instructorsUrl,
        duplicateCheckUrl,
        zeroHoursCheckUrl,
        submitUrl,
        onSubmit,
    }: {
        mode: "course" | "club";
        initialCourse?: CourseRef;
        initialClub?: ClubRef;
        initialSemester?: SemesterRef;
        initialInstructor?: InstructorRef;
        semestersUrl: string;
        instructorsUrl: string;
        duplicateCheckUrl: string;
        zeroHoursCheckUrl: string;
        submitUrl: string;
        onSubmit?: (data: FormData) => void;
    } = $props();

    // --- Form state ---
    let selectedCourse = $derived(initialCourse);
    let selectedClub = $derived(initialClub);
    let selectedSemester = $state<string>("");
    let selectedInstructor = $state<string>("");

    $effect(() => {
        selectedSemester = initialSemester?.id ?? "";
    });

    $effect(() => {
        selectedInstructor = initialInstructor?.id ?? "";
    });

    let semesters = $state<Array<{ id: string; label: string }>>([]);
    let instructors = $state<Array<{ id: string; name: string }> | undefined>(
        undefined,
    );

    $effect(() => {
        semesters = initialSemester
            ? [{ id: initialSemester.id, label: initialSemester.label }]
            : [];
    });

    $effect(() => {
        instructors = initialInstructor
            ? [{ id: initialInstructor.id, name: initialInstructor.name }]
            : undefined;
    });
    let instructorError = $state<string>("");

    // Ratings state
    let ratings = $state<Record<string, number | undefined>>({
        instructor: undefined,
        enjoyability: undefined,
        difficulty: undefined,
        recommendability: undefined,
    });

    // Workload state
    let workload = $state<Record<string, number | undefined>>({
        reading: undefined,
        writing: undefined,
        group: undefined,
        homework: undefined,
    });

    // Review text
    let reviewText = $state("");

    // Submission state
    let isSubmitting = $state(false);
    let duplicateWarning = $state("");
    let validationErrors = $state<string[]>([]);

    // --- Progressive unlock ---
    let hasSubject = $derived(
        mode === "course" ? !!selectedCourse : !!selectedClub,
    );

    let logisticsComplete = $derived(
        mode === "course"
            ? !!(selectedSemester && selectedInstructor)
            : !!selectedSemester,
    );

    let ratingsComplete = $derived(
        Object.values(ratings).every((v) => v !== undefined),
    );

    let canSubmit = $derived(
        hasSubject && logisticsComplete && ratingsComplete && !isSubmitting,
    );

    // --- Handlers ---
    function handleSemesterChange(id: string) {
        selectedSemester = id;
        selectedInstructor = "";
        instructors = undefined;
        instructorError = "";
        // In real usage, the parent page would fetch instructors via instructorsUrl
    }

    function handleInstructorChange(id: string) {
        selectedInstructor = id;
    }

    function handleRatingChange(name: string, value: number) {
        ratings[name] = value;
    }

    function handleWorkloadChange(name: string, value: number) {
        workload[name] = value;
    }

    function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        validationErrors = [];

        if (!canSubmit) {
            if (!hasSubject) validationErrors.push("Please select a subject.");
            if (!logisticsComplete)
                validationErrors.push(
                    "Please complete semester and instructor selection.",
                );
            if (!ratingsComplete)
                validationErrors.push("Please fill in all ratings.");
            return;
        }

        isSubmitting = true;
        const formData = new FormData(e.target as HTMLFormElement);
        formData.set("mode", mode);
        formData.set("semester", selectedSemester);
        if (mode === "course") {
            formData.set("courseId", selectedCourse?.id ?? "");
            formData.set("instructor", selectedInstructor);
        } else {
            formData.set("clubId", selectedClub?.id ?? "");
        }
        formData.set("text", reviewText);
        for (const [key, val] of Object.entries(ratings)) {
            if (val !== undefined) formData.set(`rating_${key}`, String(val));
        }
        for (const [key, val] of Object.entries(workload)) {
            if (val !== undefined) formData.set(`workload_${key}`, String(val));
        }

        onSubmit?.(formData);
    }

    // Provide semesters / instructors for external hydration
    export function setSemesters(data: Array<{ id: string; label: string }>) {
        semesters = data;
    }

    export function setInstructors(data: Array<{ id: string; name: string }>) {
        instructors = data;
    }

    export function setInstructorError(msg: string) {
        instructorError = msg;
    }

    export function setSubmitting(val: boolean) {
        isSubmitting = val;
    }

    export function setDuplicateWarning(msg: string) {
        duplicateWarning = msg;
    }
</script>

<form
    class="flex flex-col gap-8 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
    aria-label="Write a review"
    onsubmit={handleSubmit}
    action={submitUrl}
    method="POST"
>
    <!-- Subject display -->
    <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-[var(--fg)]">
            {mode === "course" ? "Course Review" : "Club Review"}
        </h2>
        {#if hasSubject}
            <p class="text-sm text-[var(--fg-muted)]">
                {#if mode === "course" && selectedCourse}
                    {selectedCourse.mnemonic}
                    {selectedCourse.number} - {selectedCourse.title}
                {:else if selectedClub}
                    {selectedClub.name}
                {/if}
            </p>
        {:else}
            <p class="text-sm text-[var(--fg-subtle)]">
                No {mode === "course" ? "course" : "club"} selected.
            </p>
        {/if}
    </section>

    <!-- Logistics (semester + instructor cascade) -->
    <section class="flex flex-col gap-3">
        <h3
            class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Logistics
        </h3>
        <ReviewLogisticsGrid
            {mode}
            {semesters}
            {instructors}
            {selectedSemester}
            {selectedInstructor}
            disabled={!hasSubject}
            onSemesterChange={handleSemesterChange}
            onInstructorChange={handleInstructorChange}
            error={instructorError}
        />
    </section>

    <!-- Ratings -->
    <section
        class="flex flex-col gap-4 transition-opacity duration-200 {logisticsComplete
            ? 'opacity-100'
            : 'pointer-events-none opacity-40'}"
    >
        <h3
            class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Ratings
        </h3>
        <div class="flex flex-col gap-3">
            <ReviewRatingGroup
                name="instructor"
                label="Instructor"
                value={ratings.instructor}
                disabled={!logisticsComplete}
                onChange={handleRatingChange}
            />
            <ReviewRatingGroup
                name="enjoyability"
                label="Enjoyability"
                value={ratings.enjoyability}
                disabled={!logisticsComplete}
                onChange={handleRatingChange}
            />
            <ReviewRatingGroup
                name="difficulty"
                label="Difficulty"
                value={ratings.difficulty}
                disabled={!logisticsComplete}
                onChange={handleRatingChange}
            />
            <ReviewRatingGroup
                name="recommendability"
                label="Recommend"
                value={ratings.recommendability}
                disabled={!logisticsComplete}
                onChange={handleRatingChange}
            />
        </div>
    </section>

    <!-- Workload -->
    <section
        class="flex flex-col gap-4 transition-opacity duration-200 {logisticsComplete
            ? 'opacity-100'
            : 'pointer-events-none opacity-40'}"
    >
        <h3
            class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Workload (hours per week)
        </h3>
        <div class="grid gap-4 sm:grid-cols-2">
            <ReviewWorkloadField
                name="reading"
                label="Reading"
                value={workload.reading}
                onChange={handleWorkloadChange}
            />
            <ReviewWorkloadField
                name="writing"
                label="Writing"
                value={workload.writing}
                onChange={handleWorkloadChange}
            />
            <ReviewWorkloadField
                name="group"
                label="Group Work"
                value={workload.group}
                onChange={handleWorkloadChange}
            />
            <ReviewWorkloadField
                name="homework"
                label="Homework"
                value={workload.homework}
                onChange={handleWorkloadChange}
            />
        </div>
    </section>

    <!-- Review text -->
    <section
        class="flex flex-col gap-2 transition-opacity duration-200 {logisticsComplete
            ? 'opacity-100'
            : 'pointer-events-none opacity-40'}"
    >
        <label
            for="review-text"
            class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Review (optional)
        </label>
        <textarea
            id="review-text"
            bind:value={reviewText}
            placeholder="Share your experience..."
            disabled={!logisticsComplete}
            class="min-h-24 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus-visible:border-[var(--ring)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--ring)]/15 disabled:cursor-not-allowed disabled:opacity-50"
        ></textarea>
    </section>

    <!-- Duplicate warning -->
    {#if duplicateWarning}
        <div
            class="flex gap-3 rounded border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-800 dark:border-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-200"
            role="alert"
        >
            <span class="font-medium">Warning:</span>
            {duplicateWarning}
        </div>
    {/if}

    <!-- Validation errors -->
    {#if validationErrors.length > 0}
        <div
            class="flex flex-col gap-1 rounded border border-[var(--danger)] bg-red-50 p-4 text-sm text-[var(--danger)] dark:bg-red-950/20"
            role="alert"
        >
            {#each validationErrors as err}
                <p>{err}</p>
            {/each}
        </div>
    {/if}

    <!-- Submit -->
    <div class="flex justify-end">
        <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!canSubmit}
            loading={isSubmitting}
        >
            Submit Review
        </Button>
    </div>
</form>
