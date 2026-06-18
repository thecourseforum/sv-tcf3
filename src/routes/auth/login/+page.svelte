<script lang="ts">
    import { enhance } from "$app/forms";

    let { form } = $props();
</script>

<div class="flex min-h-[70vh] items-center justify-center px-4">
    <div
        class="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-sm"
    >
        <h1 class="text-2xl font-bold text-[var(--fg)]">Sign in</h1>
        <p class="mt-1 text-sm text-[var(--fg-muted)]">
            Welcome back to theCourseForum.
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
                    autocomplete="current-password"
                    class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
            </div>

            <button
                type="submit"
                class="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
            >
                Sign in
            </button>
        </form>

        <div class="mt-6 space-y-2 text-center text-sm text-[var(--fg-muted)]">
            <p>
                <a
                    href="/auth/forgot"
                    class="font-medium text-[var(--primary)] hover:underline"
                >
                    Forgot your password?
                </a>
            </p>
            <p>
                Don't have an account?
                <a
                    href="/auth/signup"
                    class="font-medium text-[var(--primary)] hover:underline"
                >
                    Sign up
                </a>
            </p>
        </div>
    </div>
</div>
