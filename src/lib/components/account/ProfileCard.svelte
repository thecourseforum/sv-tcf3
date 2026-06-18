<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";

    export interface ProfileData {
        firstName: string;
        lastName: string;
        graduationYear: string;
    }

    let {
        firstName = "",
        lastName = "",
        graduationYear = "",
        errors = {},
        submitting = false,
        onSave,
        onDeleteClick,
        me = {
            isAuthenticated: false,
            user: null,
            votes: {},
            ownedReviewIds: new Set(),
        },
    }: {
        firstName: string;
        lastName: string;
        graduationYear: string;
        errors?: Record<string, string>;
        submitting?: boolean;
        onSave: (data: ProfileData) => void;
        onDeleteClick: () => void;
        me?: MePersonalization;
    } = $props();

    let editFirstName = $state("");
    let editLastName = $state("");
    let editGraduationYear = $state("");

    $effect(() => {
        editFirstName = firstName;
    });
    $effect(() => {
        editLastName = lastName;
    });
    $effect(() => {
        editGraduationYear = graduationYear;
    });

    let displayName = $derived(
        me.isAuthenticated && me.user
            ? `${me.user.firstName} ${me.user.lastName}`
            : `${firstName} ${lastName}`.trim() || "Anonymous",
    );

    function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        onSave({
            firstName: editFirstName,
            lastName: editLastName,
            graduationYear: editGraduationYear,
        });
    }
</script>

<div
    class="w-full max-w-md bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden"
>
    <!-- Banner -->
    <div
        class="h-40 bg-gradient-to-br from-[var(--primary)] to-blue-700 dark:from-blue-800 dark:to-blue-900"
    ></div>

    <!-- Profile avatar area -->
    <div class="px-8 -mt-8">
        <div
            class="h-16 w-16 rounded-full bg-[var(--bg-muted)] border-4 border-[var(--bg-elevated)] flex items-center justify-center text-lg font-semibold text-[var(--fg-muted)]"
            aria-hidden="true"
        >
            {displayName.charAt(0).toUpperCase()}
        </div>
        <h2 class="mt-2 text-lg font-semibold text-[var(--fg)]">
            {displayName}
        </h2>
    </div>

    <!-- Form -->
    <form class="px-8 pt-4 pb-8 space-y-4" onsubmit={handleSubmit}>
        <div>
            <label
                for="profile-first-name"
                class="block text-sm font-medium text-[var(--fg)] mb-1"
            >
                First Name
            </label>
            <input
                id="profile-first-name"
                type="text"
                bind:value={editFirstName}
                class="w-full h-10 px-3 text-sm bg-[var(--bg-elevated)] border rounded transition-colors duration-150 focus:outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 {errors.firstName
                    ? 'border-red-500'
                    : 'border-[var(--border)]'}"
                aria-invalid={!!errors.firstName}
                aria-describedby={errors.firstName
                    ? "error-first-name"
                    : undefined}
            />
            {#if errors.firstName}
                <p
                    id="error-first-name"
                    class="mt-1 text-xs text-[var(--danger)]"
                >
                    {errors.firstName}
                </p>
            {/if}
        </div>

        <div>
            <label
                for="profile-last-name"
                class="block text-sm font-medium text-[var(--fg)] mb-1"
            >
                Last Name
            </label>
            <input
                id="profile-last-name"
                type="text"
                bind:value={editLastName}
                class="w-full h-10 px-3 text-sm bg-[var(--bg-elevated)] border rounded transition-colors duration-150 focus:outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 {errors.lastName
                    ? 'border-red-500'
                    : 'border-[var(--border)]'}"
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName
                    ? "error-last-name"
                    : undefined}
            />
            {#if errors.lastName}
                <p
                    id="error-last-name"
                    class="mt-1 text-xs text-[var(--danger)]"
                >
                    {errors.lastName}
                </p>
            {/if}
        </div>

        <div>
            <label
                for="profile-grad-year"
                class="block text-sm font-medium text-[var(--fg)] mb-1"
            >
                Graduation Year
            </label>
            <input
                id="profile-grad-year"
                type="text"
                bind:value={editGraduationYear}
                class="w-full h-10 px-3 text-sm bg-[var(--bg-elevated)] border rounded transition-colors duration-150 focus:outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 {errors.graduationYear
                    ? 'border-red-500'
                    : 'border-[var(--border)]'}"
                aria-invalid={!!errors.graduationYear}
                aria-describedby={errors.graduationYear
                    ? "error-grad-year"
                    : undefined}
            />
            {#if errors.graduationYear}
                <p
                    id="error-grad-year"
                    class="mt-1 text-xs text-[var(--danger)]"
                >
                    {errors.graduationYear}
                </p>
            {/if}
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-between pt-2">
            <button
                type="button"
                class="text-sm font-medium text-[var(--danger)] hover:underline transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 rounded"
                onclick={onDeleteClick}
            >
                Delete Account
            </button>
            <button
                type="submit"
                disabled={submitting}
                class="h-10 px-4 text-sm font-medium rounded bg-[var(--primary)] text-white hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {#if submitting}
                    Saving...
                {:else}
                    Save Changes
                {/if}
            </button>
        </div>
    </form>
</div>
