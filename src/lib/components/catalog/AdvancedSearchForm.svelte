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
    const daysOpts = $derived(toChoices(daysChoices));

    let selectedSemester = $state(untrack(() => values.semester ?? ""));
    let selectedSchool = $state(untrack(() => values.school ?? ""));
    let selectedSubject = $state(untrack(() => values.subject ?? ""));
    let selectedSort = $state(untrack(() => values.sort ?? ""));
    let selectedDiscipline = $state(untrack(() => values.discipline ?? ""));
    let selectedDays = $state(untrack(() => values.days ?? ""));
</script>

<form
    {action}
    method="GET"
    class="space-y-4"
    aria-label="Advanced course search"
>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
            <label
                for="search-semester"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                Semester
            </label>
            <ComboDropdown
                name="semester"
                choices={semesterOpts}
                bind:selected={selectedSemester}
                placeholder="Any semester"
                ariaLabel="Filter by semester"
                inputId="search-semester"
                submitOnSelect={true}
            />
        </div>

        <div>
            <label
                for="search-school"
                class="mb-1 block text-sm font-medium text-[var(--fg)]"
            >
                School
            </label>
            <ComboDropdown
                name="school"
                choices={schoolOpts}
                bind:selected={selectedSchool}
                placeholder="Any school"
                ariaLabel="Filter by school"
                inputId="search-school"
                submitOnSelect={true}
            />
        </div>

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
                submitOnSelect={true}
            />
        </div>
    </div>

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
            Advanced filters
        </button>
    </div>

    {#if advancedOpen}
        <div
            id="advanced-filters"
            class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
            <div>
                <label
                    for="search-sort"
                    class="mb-1 block text-sm font-medium text-[var(--fg)]"
                >
                    Sort by
                </label>
                <ComboDropdown
                    name="sort"
                    choices={sortOpts}
                    bind:selected={selectedSort}
                    placeholder="Default"
                    ariaLabel="Sort results by"
                    inputId="search-sort"
                    submitOnSelect={true}
                />
            </div>

            <div>
                <label
                    for="search-discipline"
                    class="mb-1 block text-sm font-medium text-[var(--fg)]"
                >
                    Discipline
                </label>
                <ComboDropdown
                    name="discipline"
                    choices={disciplineOpts}
                    bind:selected={selectedDiscipline}
                    placeholder="Any discipline"
                    ariaLabel="Filter by discipline"
                    inputId="search-discipline"
                    submitOnSelect={true}
                />
            </div>

            <div>
                <label
                    for="search-days"
                    class="mb-1 block text-sm font-medium text-[var(--fg)]"
                >
                    Days
                </label>
                <ComboDropdown
                    name="days"
                    choices={daysOpts}
                    bind:selected={selectedDays}
                    placeholder="Any days"
                    ariaLabel="Filter by days"
                    inputId="search-days"
                    submitOnSelect={true}
                />
            </div>
        </div>
    {/if}
</form>
