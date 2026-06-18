<script lang="ts">
    import { enhance } from "$app/forms";

    let { data, form } = $props();
</script>

<div class="flex min-h-[70vh] items-center justify-center px-4">
    <div
        class="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-sm"
    >
        <h1 class="text-2xl font-bold text-[var(--fg)]">Verify your email</h1>
        <p class="mt-1 text-sm text-[var(--fg-muted)]">
            Enter the verification code sent to your email.
        </p>

        {#if form?.error}
            <div
                class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                role="alert"
            >
                {form.error}
            </div>
        {/if}

        {#if form?.success}
            <div
                class="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
                role="status"
            >
                {form.message}
            </div>
        {/if}

        <form
            method="POST"
            action="?/confirm"
            use:enhance
            class="mt-6 space-y-4"
        >
            <input
                type="hidden"
                name="username"
                value={form?.username ?? data.username}
            />

            <div>
                <label
                    for="code"
                    class="block text-sm font-medium text-[var(--fg)]"
                >
                    Verification code
                </label>
                <input
                    type="text"
                    id="code"
                    name="code"
                    required
                    autocomplete="one-time-code"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="123456"
                />
            </div>

            <button
                type="submit"
                class="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
            >
                Verify
            </button>
        </form>

        <form method="POST" action="?/resend" use:enhance class="mt-4">
            <input
                type="hidden"
                name="username"
                value={form?.username ?? data.username}
            />
            <button
                type="submit"
                class="w-full text-center text-sm font-medium text-[var(--primary)] hover:underline"
            >
                Resend verification code
            </button>
        </form>
    </div>
</div>
