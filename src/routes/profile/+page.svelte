<script lang="ts">
    import { enhance } from "$app/forms";

    let { data, form } = $props();

    let user = $derived(form?.user ?? data.user) as {
        firstName: string;
        lastName: string;
        graduationYear: string;
    };

    let formErrors = $derived(
        (form?.formErrors ?? {}) as Record<string, string>,
    );
</script>

<svelte:head>
    <title>My Profile | theCourseForum</title>
</svelte:head>

<div class="w-full max-w-2xl mx-auto px-4 py-8">
    <h1 class="text-2xl font-semibold text-[var(--fg)] mb-6">My Profile</h1>

    <div class="flex justify-center">
        <div
            class="w-full max-w-md bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl overflow-hidden"
        >
            <!-- Banner -->
            <div
                class="h-24 bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-800 dark:to-blue-900"
            ></div>

            <!-- Profile avatar area -->
            <div class="px-6 -mt-8">
                <div
                    class="h-16 w-16 rounded-full bg-[var(--bg-muted)] border-4 border-[var(--bg-elevated)] flex items-center justify-center text-lg font-semibold text-[var(--fg-muted)]"
                    aria-hidden="true"
                >
                    {(user.firstName || "?").charAt(0).toUpperCase()}
                </div>
                <h2 class="mt-2 text-lg font-semibold text-[var(--fg)]">
                    {user.firstName}
                    {user.lastName}
                </h2>
            </div>

            <!-- Save form -->
            <form
                method="POST"
                action="?/save"
                use:enhance
                class="px-6 pt-4 pb-6 space-y-4"
            >
                <div>
                    <label
                        for="profile-first-name"
                        class="block text-sm font-medium text-[var(--fg)] mb-1"
                    >
                        First Name
                    </label>
                    <input
                        id="profile-first-name"
                        name="firstName"
                        type="text"
                        value={user.firstName}
                        class="w-full h-10 px-3 text-sm bg-[var(--bg-elevated)] border rounded transition-colors duration-150 focus:outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 {formErrors.firstName
                            ? 'border-red-500'
                            : 'border-[var(--border)]'}"
                        aria-invalid={!!formErrors.firstName}
                        aria-describedby={formErrors.firstName
                            ? "error-first-name"
                            : undefined}
                    />
                    {#if formErrors.firstName}
                        <p
                            id="error-first-name"
                            class="mt-1 text-xs text-[var(--danger)]"
                        >
                            {formErrors.firstName}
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
                        name="lastName"
                        type="text"
                        value={user.lastName}
                        class="w-full h-10 px-3 text-sm bg-[var(--bg-elevated)] border rounded transition-colors duration-150 focus:outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 {formErrors.lastName
                            ? 'border-red-500'
                            : 'border-[var(--border)]'}"
                        aria-invalid={!!formErrors.lastName}
                        aria-describedby={formErrors.lastName
                            ? "error-last-name"
                            : undefined}
                    />
                    {#if formErrors.lastName}
                        <p
                            id="error-last-name"
                            class="mt-1 text-xs text-[var(--danger)]"
                        >
                            {formErrors.lastName}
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
                        name="graduationYear"
                        type="text"
                        value={user.graduationYear}
                        class="w-full h-10 px-3 text-sm bg-[var(--bg-elevated)] border rounded transition-colors duration-150 focus:outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 {formErrors.graduationYear
                            ? 'border-red-500'
                            : 'border-[var(--border)]'}"
                        aria-invalid={!!formErrors.graduationYear}
                        aria-describedby={formErrors.graduationYear
                            ? "error-grad-year"
                            : undefined}
                    />
                    {#if formErrors.graduationYear}
                        <p
                            id="error-grad-year"
                            class="mt-1 text-xs text-[var(--danger)]"
                        >
                            {formErrors.graduationYear}
                        </p>
                    {/if}
                </div>

                <!-- Actions -->
                <div class="flex items-center justify-between pt-2">
                    <button
                        type="submit"
                        class="h-10 px-4 text-sm font-medium rounded bg-[var(--primary)] text-white hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                    >
                        Save Changes
                    </button>
                </div>
            </form>

            <!-- Delete form (separate action) -->
            <form
                method="POST"
                action="?/delete"
                use:enhance={() => {
                    return async ({ update }) => {
                        update();
                    };
                }}
                class="px-6 pb-6"
            >
                <button
                    type="submit"
                    class="text-sm font-medium text-[var(--danger)] hover:underline transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 rounded"
                    onclick={(e) => {
                        if (
                            !confirm(
                                "Are you sure you want to delete your account? This action cannot be undone.",
                            )
                        ) {
                            e.preventDefault();
                        }
                    }}
                >
                    Delete Account
                </button>
            </form>
        </div>
    </div>
</div>
