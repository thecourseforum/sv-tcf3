<script lang="ts">
    import { enhance } from "$app/forms";

    let { form } = $props();
</script>

<div class="flex min-h-[70vh] items-center justify-center px-4">
    <div
        class="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-sm"
    >
        <h1 class="text-2xl font-bold text-[var(--fg)]">Create an account</h1>
        <p class="mt-1 text-sm text-[var(--fg-muted)]">
            Join theCourseForum to read and write reviews.
        </p>

        {#if form?.error}
            <div
                class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                role="alert"
            >
                {form.error}
            </div>
        {/if}

        <form method="POST" use:enhance class="mt-6 space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label
                        for="firstName"
                        class="block text-sm font-medium text-[var(--fg)]"
                    >
                        First name
                    </label>
                    <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        value={form?.firstName ?? ""}
                        autocomplete="given-name"
                        class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    />
                </div>
                <div>
                    <label
                        for="lastName"
                        class="block text-sm font-medium text-[var(--fg)]"
                    >
                        Last name
                    </label>
                    <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        value={form?.lastName ?? ""}
                        autocomplete="family-name"
                        class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    />
                </div>
            </div>

            <div>
                <label
                    for="email"
                    class="block text-sm font-medium text-[var(--fg)]"
                >
                    Email
                </label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={form?.email ?? ""}
                    required
                    autocomplete="email"
                    class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="you@virginia.edu"
                />
            </div>

            <div>
                <label
                    for="password"
                    class="block text-sm font-medium text-[var(--fg)]"
                >
                    Password
                </label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    required
                    autocomplete="new-password"
                    class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
                <p class="mt-1 text-xs text-[var(--fg-subtle)]">
                    Min 8 characters, with upper + lower + number + symbol.
                </p>
            </div>

            <button
                type="submit"
                class="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
            >
                Create account
            </button>
        </form>

        <p class="mt-6 text-center text-sm text-[var(--fg-muted)]">
            Already have an account?
            <a
                href="/auth/login"
                class="font-medium text-[var(--primary)] hover:underline"
            >
                Sign in
            </a>
        </p>
    </div>
</div>
