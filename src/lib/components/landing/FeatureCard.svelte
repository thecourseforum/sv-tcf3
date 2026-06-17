<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        href,
        icon,
        title,
        description,
        requiresAuth = false,
        loginMessage = "Sign in to access this feature",
    }: {
        href: string;
        icon: "search" | "calendar" | "edit";
        title: string;
        description: string;
        requiresAuth?: boolean;
        loginMessage?: string;
    } = $props();

    const iconNameMap: Record<string, string> = {
        search: "Search",
        calendar: "Calendar",
        edit: "PenLine",
    };

    let iconName = $derived(iconNameMap[icon]);
</script>

<a
    {href}
    class="group relative flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 transition-all duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
    aria-label={title}
>
    <div
        class="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--primary)] transition-colors group-hover:bg-[var(--primary)] group-hover:text-white"
    >
        <Icon name={iconName} size="md" ariaHidden={true} />
    </div>

    <h3 class="text-base font-semibold text-[var(--fg)]">{title}</h3>

    <p class="text-sm text-[var(--fg-muted)]">{description}</p>

    {#if requiresAuth}
        <span
            class="mt-auto inline-flex items-center gap-1 text-xs font-medium text-[var(--fg-subtle)]"
            aria-label={loginMessage}
        >
            <Icon name="Lock" size="xs" ariaHidden={true} />
            {loginMessage}
        </span>
    {/if}
</a>
