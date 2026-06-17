<script lang="ts">
    import { Clock, ExternalLink } from "@lucide/svelte";

    let {
        number,
        type,
        units = null,
        times = null,
        enrollmentTaken,
        enrollmentLimit,
        waitlistTaken,
        waitlistLimit,
        semCode,
        href,
    }: {
        number: string;
        type: string;
        units: number | null;
        times: string | null;
        enrollmentTaken: number;
        enrollmentLimit: number;
        waitlistTaken: number;
        waitlistLimit: number;
        semCode: string;
        href: string;
    } = $props();

    const enrollmentPct = $derived(
        enrollmentLimit > 0
            ? Math.min((enrollmentTaken / enrollmentLimit) * 100, 100)
            : 0,
    );

    const waitlistPct = $derived(
        waitlistLimit > 0
            ? Math.min((waitlistTaken / waitlistLimit) * 100, 100)
            : 0,
    );

    const isFull = $derived(enrollmentTaken >= enrollmentLimit);

    const unitsLabel = $derived(
        units !== null ? `${units} Unit${units !== 1 ? "s" : ""}` : null,
    );
</script>

<a
    {href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Section {number} — {type}{times
        ? `, ${times}`
        : ''} — opens in SIS"
    class="group flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-inherit no-underline transition-[border-color,box-shadow,transform] duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
>
    <!-- Header row: section number + type/units + external icon -->
    <div class="flex items-center justify-between gap-2">
        <span class="font-semibold text-[var(--fg)]">Section {number}</span>
        <span class="flex items-center gap-1.5 text-sm text-[var(--fg-muted)]">
            {type}{#if unitsLabel}&nbsp;({unitsLabel}){/if}
            <ExternalLink
                class="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
            />
        </span>
    </div>

    <!-- Body: times + enrollment bars -->
    <div
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
        {#if times}
            <div
                class="flex items-center gap-1.5 text-sm text-[var(--fg-muted)]"
            >
                <Clock class="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{times}</span>
            </div>
        {/if}

        <div class="flex flex-col gap-2 sm:ml-auto sm:items-end">
            <!-- Enrollment bar -->
            <div class="flex items-center gap-2 text-sm">
                <span class="text-[var(--fg-muted)]">Enrolled:</span>
                <div
                    class="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--bg-muted)]"
                    role="progressbar"
                    aria-valuenow={enrollmentTaken}
                    aria-valuemin={0}
                    aria-valuemax={enrollmentLimit}
                    aria-label="Enrollment: {enrollmentTaken} of {enrollmentLimit}"
                >
                    <div
                        class="h-full rounded-full transition-[width] duration-300 {isFull
                            ? 'bg-[var(--danger)]'
                            : 'bg-[var(--success)]'}"
                        style="width: {enrollmentPct}%"
                    ></div>
                </div>
                <span class="font-medium text-[var(--fg)]">
                    {enrollmentTaken}/{enrollmentLimit}
                </span>
            </div>

            <!-- Waitlist bar (only when waitlistLimit > 0) -->
            {#if waitlistLimit > 0}
                <div class="flex items-center gap-2 text-sm">
                    <span class="text-[var(--fg-muted)]">Waitlist:</span>
                    <div
                        class="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--bg-muted)]"
                        role="progressbar"
                        aria-valuenow={waitlistTaken}
                        aria-valuemin={0}
                        aria-valuemax={waitlistLimit}
                        aria-label="Waitlist: {waitlistTaken} of {waitlistLimit}"
                    >
                        <div
                            class="h-full rounded-full bg-[var(--warning)] transition-[width] duration-300"
                            style="width: {waitlistPct}%"
                        ></div>
                    </div>
                    <span class="font-medium text-[var(--fg)]">
                        {waitlistTaken}/{waitlistLimit}
                    </span>
                </div>
            {/if}
        </div>
    </div>
</a>
