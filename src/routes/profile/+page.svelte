<script lang="ts">
    import { enhance } from "$app/forms";
    import DeleteProfileModal from "$lib/components/account/DeleteProfileModal.svelte";

    let { data, form } = $props();

    let user = $derived(form?.user ?? data.user) as {
        firstName: string;
        lastName: string;
        graduationYear: string;
    };

    let formErrors = $derived(
        (form?.formErrors ?? {}) as Record<string, string>,
    );

    let showDeleteModal = $state(false);
    let isDeleting = $state(false);
</script>

<svelte:head>
    <title>My Profile | theCourseForum</title>
</svelte:head>

<div class="w-full max-w-2xl mx-auto px-4 py-8">
    <h1 class="text-2xl font-semibold text-[var(--fg)] mb-6">My Profile</h1>

    <div class="flex justify-center">
        <div
            class="w-full max-w-md bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden"
        >
            <!-- Banner (graceful placeholder for UVA library image) -->
            <div
                class="h-24 bg-gradient-to-r from-[var(--primary)] to-blue-700 dark:from-blue-900 dark:to-blue-950"
                aria-hidden="true"
            ></div>

            <!-- Profile form body -->
            <div class="px-6 pt-6 pb-6">
                <form
                    method="POST"
                    action="?/save"
                    use:enhance
                    class="space-y-5"
                >
                    <section>
                        <h2
                            class="text-lg font-semibold text-[var(--fg)] mb-4 flex items-center gap-2"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                class="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path
                                    d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                                ></path>
                                <path
                                    d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                                ></path>
                            </svg>
                            My Details
                        </h2>

                        <div class="space-y-4">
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
                                        : "hint-first-name"}
                                />
                                <span
                                    id="hint-first-name"
                                    class="mt-1 block text-xs text-[var(--fg-subtle)]"
                                >
                                    Your name is never public.
                                </span>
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
                        </div>
                    </section>

                    <!-- Actions -->
                    <div class="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            class="h-10 px-4 text-sm font-medium rounded bg-[var(--primary)] text-white hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                        >
                            Save Profile
                        </button>
                        <button
                            type="button"
                            class="h-10 px-4 text-sm font-medium rounded border border-red-300 text-[var(--danger)] hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                            onclick={() => (showDeleteModal = true)}
                        >
                            Delete Profile
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<DeleteProfileModal
    isOpen={showDeleteModal}
    onClose={() => (showDeleteModal = false)}
    onConfirm={() => {
        isDeleting = true;
        // Submit the delete form programmatically
        const form = document.createElement("form");
        form.method = "POST";
        form.action = "?/delete";
        document.body.appendChild(form);
        form.submit();
    }}
    {isDeleting}
/>
