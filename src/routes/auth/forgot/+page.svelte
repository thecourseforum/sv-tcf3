<script lang="ts">
    import { enhance } from "$app/forms";

    let { form } = $props();

    let step = $derived(form?.step ?? "request");
</script>

<div class="flex min-h-[70vh] items-center justify-center px-4">
    <div
        class="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-sm"
    >
        <h1 class="text-2xl font-bold text-[var(--fg)]">Reset password</h1>

        {#if form?.error}
            <div
                class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                role="alert"
            >
                {form.error}
            </div>
        {/if}

        {#if step === "request"}
            <p class="mt-1 text-sm text-[var(--fg-muted)]">
                Enter your email and we'll send a reset code.
            </p>

            <form
                method="POST"
                action="?/request"
                use:enhance
                class="mt-6 space-y-4"
            >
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

                <button
                    type="submit"
                    class="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                >
                    Send reset code
                </button>
            </form>
        {:else}
            <p class="mt-1 text-sm text-[var(--fg-muted)]">
                Enter the code sent to your email and your new password.
            </p>

            <form
                method="POST"
                action="?/confirm"
                use:enhance
                class="mt-6 space-y-4"
            >
                <input type="hidden" name="email" value={form?.email ?? ""} />

                <div>
                    <label
                        for="code"
                        class="block text-sm font-medium text-[var(--fg)]"
                    >
                        Reset code
                    </label>
                    <input
                        type="text"
                        id="code"
                        name="code"
                        required
                        autocomplete="one-time-code"
                        inputmode="numeric"
                        class="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                        placeholder="123456"
                    />
                </div>

                <div>
                    <label
                        for="newPassword"
                        class="block text-sm font-medium text-[var(--fg)]"
                    >
                        New password
                    </label>
                    <input
                        type="password"
                        id="newPassword"
                        name="newPassword"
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
                    Reset password
                </button>
            </form>
        {/if}

        <p class="mt-6 text-center text-sm text-[var(--fg-muted)]">
            <a
                href="/auth/login"
                class="font-medium text-[var(--primary)] hover:underline"
            >
                Back to sign in
            </a>
        </p>
    </div>
</div>
