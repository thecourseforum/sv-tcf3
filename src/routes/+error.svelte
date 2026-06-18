<script lang="ts">
    import { page } from "$app/state";
</script>

<div
    class="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
>
    <h1 class="text-6xl font-bold tracking-tight text-[var(--fg)]">
        {page.status}
    </h1>

    {#if page.status === 404}
        <p class="mt-4 text-lg text-[var(--fg-muted)]">
            Page not found. The URL you requested does not exist.
        </p>
    {:else}
        <p class="mt-4 text-lg text-[var(--fg-muted)]">
            {page.error?.message ?? "Something went wrong."}
        </p>
    {/if}

    <a
        href="/"
        class="mt-8 inline-flex items-center rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
    >
        Back to home
    </a>
</div>
