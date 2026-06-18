<script lang="ts">
    import { untrack } from "svelte";
    import ComboDropdown from "$lib/components/ui/ComboDropdown.svelte";

    export interface AdvancedSearchValues {
        semester?: string;
        school?: string;
        subject?: string;
        sort?: string;
        discipline?: string;
        days?: string;
        course_number?: string;
        title?: string;
        min_gpa?: string;
        component?: string;
        instructor?: string;
        description?: string;
        units_min?: string;
        units_max?: string;
        open_sections?: string;
        start_time?: string;
        end_time?: string;
    }

    let {
        action,
        semesterChoices,
        schoolChoices,
        subjectChoices,
        sortChoices,
        disciplineChoices,
        daysChoices,
        values = {},
        hasAdvancedParams = false,
    }: {
        action: string;
        semesterChoices: Array<[string, string]>;
        schoolChoices: Array<[string, string]>;
        subjectChoices: Array<[string, string]>;
        sortChoices: Array<[string, string]>;
        disciplineChoices: Array<[string, string]>;
        daysChoices: Array<[string, string]>;
        values?: AdvancedSearchValues;
        hasAdvancedParams?: boolean;
    } = $props();

    let advancedOpen = $state(untrack(() => hasAdvancedParams));

    function toChoices(
        pairs: Array<[string, string]>,
    ): Array<{ value: string; label: string }> {
        return pairs.map(([value, label]) => ({ value, label }));
    }

    const semesterOpts = $derived(toChoices(semesterChoices));
    const schoolOpts = $derived(toChoices(schoolChoices));
    const subjectOpts = $derived(toChoices(subjectChoices));
    const sortOpts = $derived(toChoices(sortChoices));
    const disciplineOpts = $derived(toChoices(disciplineChoices));

    let selectedSemester = $state(untrack(() => values.semester ?? ""));
    let selectedSchool = $state(untrack(() => values.school ?? ""));
    let selectedSubject = $state(untrack(() => values.subject ?? ""));
    let selectedSort = $state(untrack(() => values.sort ?? ""));

    let courseNumber = $state(untrack(() => values.course_number ?? ""));
    let titleValue = $state(untrack(() => values.title ?? ""));
    let minGpa = $state(untrack(() => values.min_gpa ?? ""));
    let componentValue = $state(untrack(() => values.component ?? ""));
    let instructorValue = $state(untrack(() => values.instructor ?? ""));
    let descriptionValue = $state(untrack(() => values.description ?? ""));
    let unitsMin = $state(untrack(() => values.units_min ?? ""));
    let unitsMax = $state(untrack(() => values.units_max ?? ""));
    let openSections = $state(untrack(() => values.open_sections === "on"));
    let startTime = $state(untrack(() => values.start_time ?? ""));
    let endTime = $state(untrack(() => values.end_time ?? ""));

    // Parse selected days from comma-separated string
    let selectedDaysSet = $state<Set<string>>(
        untrack(() => new Set((values.days ?? "").split(",").filter(Boolean))),
    );

    // Parse selected disciplines from comma-separated string
    let selectedDisciplinesSet = $state<Set<string>>(
        untrack(
            () => new Set((values.discipline ?? "").split(",").filter(Boolean)),
        ),
    );

    function toggleDay(value: string) {
        const next = new Set(selectedDaysSet);
        if (next.has(value)) {
            next.delete(value);
        } else {
            next.add(value);
        }
        selectedDaysSet = next;
    }

    function toggleDiscipline(value: string) {
        const next = new Set(selectedDisciplinesSet);
        if (next.has(value)) {
            next.delete(value);
        } else {
            next.add(value);
        }
        selectedDisciplinesSet = next;
    }

    let daysHiddenValue = $derived(
        Array.from(selectedDaysSet).filter(Boolean).join(","),
    );
    let disciplineHiddenValue = $derived(
        Array.from(selectedDisciplinesSet).filter(Boolean).join(","),
    );
</script>

<form
    {action}
    method="GET"
    class="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
    aria-label="Advanced course search"
>
    <!-- Row 1: Term, Department, Min GPA -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
            <label
                for="search-semester"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Term
            </label>
            <ComboDropdown
                name="semester"
                choices={semesterOpts}
                bind:selected={selectedSemester}
                placeholder="Any term"
                ariaLabel="Filter by term"
                inputId="search-semester"
                submitOnSelect={false}
            />
        </div>

        <div>
            <label
                for="search-school"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Department
            </label>
            <ComboDropdown
                name="school"
                choices={schoolOpts}
                bind:selected={selectedSchool}
                placeholder="Any department"
                ariaLabel="Filter by department"
                inputId="search-school"
                submitOnSelect={false}
            />
        </div>

        <div>
            <label
                for="id_min_gpa"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Min GPA
            </label>
            <input
                type="number"
                name="min_gpa"
                id="id_min_gpa"
                bind:value={minGpa}
                placeholder="0.0 - 4.0"
                min="0"
                max="4"
                step="0.1"
                class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
            />
        </div>
    </div>

    <!-- Row 2: Subject, Course Number, Title -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
            <label
                for="search-subject"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Subject
            </label>
            <ComboDropdown
                name="subject"
                choices={subjectOpts}
                bind:selected={selectedSubject}
                placeholder="Any subject"
                ariaLabel="Filter by subject"
                inputId="search-subject"
                mnemonicSearch={true}
                submitOnSelect={false}
            />
        </div>

        <div>
            <label
                for="id_course_number"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Course Number
            </label>
            <input
                type="text"
                name="course_number"
                id="id_course_number"
                bind:value={courseNumber}
                placeholder="e.g. 31, 3100"
                class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
            />
        </div>

        <div>
            <label
                for="id_title"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Title
            </label>
            <input
                type="text"
                name="title"
                id="id_title"
                bind:value={titleValue}
                placeholder="Enter a course title"
                class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
            />
        </div>
    </div>

    <!-- Advanced collapsible -->
    <div>
        <button
            type="button"
            class="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 rounded"
            aria-expanded={advancedOpen}
            aria-controls="advanced-filters"
            onclick={() => (advancedOpen = !advancedOpen)}
        >
            <svg
                class="h-4 w-4 transition-transform {advancedOpen
                    ? 'rotate-90'
                    : ''}"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M9 5l7 7-7 7"
                />
            </svg>
            Advanced
        </button>
    </div>

    {#if advancedOpen}
        <div id="advanced-filters" class="space-y-4">
            <!-- Row 3: Component, Instructor, Sort By -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <label
                        for="id_component"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                    >
                        Component
                    </label>
                    <input
                        type="text"
                        name="component"
                        id="id_component"
                        bind:value={componentValue}
                        placeholder="e.g. Lecture, Lab"
                        class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                    />
                </div>

                <div>
                    <label
                        for="id_instructor"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                    >
                        Instructor
                    </label>
                    <input
                        type="text"
                        name="instructor"
                        id="id_instructor"
                        bind:value={instructorValue}
                        placeholder="Instructor name"
                        class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                    />
                </div>

                <div>
                    <label
                        for="search-sort"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                    >
                        Sort By
                    </label>
                    <ComboDropdown
                        name="sort"
                        choices={sortOpts}
                        bind:selected={selectedSort}
                        placeholder="Default"
                        ariaLabel="Sort results by"
                        inputId="search-sort"
                        submitOnSelect={false}
                    />
                </div>
            </div>

            <!-- Row 4: Units, Description, Open Sections -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <label
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                    >
                        Units
                    </label>
                    <div class="flex items-center gap-2">
                        <input
                            type="text"
                            name="units_min"
                            bind:value={unitsMin}
                            placeholder="Min"
                            class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                        />
                        <span class="text-sm text-[var(--fg-muted)]"
                            >&ndash;</span
                        >
                        <input
                            type="text"
                            name="units_max"
                            bind:value={unitsMax}
                            placeholder="Max"
                            class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                        />
                    </div>
                </div>

                <div>
                    <label
                        for="id_description"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                    >
                        Description
                    </label>
                    <input
                        type="text"
                        name="description"
                        id="id_description"
                        bind:value={descriptionValue}
                        placeholder="Search within description"
                        class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                    />
                </div>

                <div class="flex items-end">
                    <label
                        class="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--fg)]"
                    >
                        <input
                            type="checkbox"
                            name="open_sections"
                            checked={openSections}
                            onchange={() => (openSections = !openSections)}
                            class="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)]"
                        />
                        <span>Open sections only</span>
                    </label>
                </div>
            </div>

            <!-- Discipline checkboxes -->
            <fieldset>
                <legend class="mb-2 text-sm font-medium text-[var(--fg)]">
                    Discipline
                </legend>
                <input
                    type="hidden"
                    name="discipline"
                    value={disciplineHiddenValue}
                />
                <div class="flex flex-wrap gap-3">
                    {#each disciplineOpts as opt (opt.value)}
                        <label
                            class="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[var(--fg)]"
                        >
                            <input
                                type="checkbox"
                                checked={selectedDisciplinesSet.has(opt.value)}
                                onchange={() => toggleDiscipline(opt.value)}
                                class="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)]"
                            />
                            <span>{opt.label}</span>
                        </label>
                    {/each}
                </div>
            </fieldset>

            <!-- Days & Times -->
            <fieldset>
                <legend class="mb-2 text-sm font-medium text-[var(--fg)]">
                    Days &amp; Times
                </legend>
                <input type="hidden" name="days" value={daysHiddenValue} />
                <div class="flex flex-wrap items-end gap-4">
                    <div class="flex flex-wrap gap-3">
                        {#each daysChoices as [value, label] (value)}
                            <label
                                class="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[var(--fg)]"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedDaysSet.has(value)}
                                    onchange={() => toggleDay(value)}
                                    class="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)]"
                                />
                                <span>{label}</span>
                            </label>
                        {/each}
                    </div>
                    <div class="flex items-center gap-2">
                        <div>
                            <label
                                for="id_start_time"
                                class="mb-1 block text-xs font-medium text-[var(--fg-muted)]"
                            >
                                Start
                            </label>
                            <input
                                type="time"
                                name="start_time"
                                id="id_start_time"
                                bind:value={startTime}
                                class="h-9 rounded border border-[var(--border)] bg-[var(--bg-muted)] px-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                            />
                        </div>
                        <div>
                            <label
                                for="id_end_time"
                                class="mb-1 block text-xs font-medium text-[var(--fg-muted)]"
                            >
                                End
                            </label>
                            <input
                                type="time"
                                name="end_time"
                                id="id_end_time"
                                bind:value={endTime}
                                class="h-9 rounded border border-[var(--border)] bg-[var(--bg-muted)] px-2 text-sm text-[var(--fg)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                            />
                        </div>
                    </div>
                </div>
            </fieldset>
        </div>
    {/if}

    <!-- Actions -->
    <div class="flex items-center gap-3 pt-2">
        <button
            type="submit"
            class="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--primary)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
        >
            Search Classes
        </button>
        <a
            href={action}
            class="rounded-lg px-4 py-2 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
        >
            Clear
        </a>
    </div>
</form>
