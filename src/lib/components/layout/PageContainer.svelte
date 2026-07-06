<script lang="ts">
    let {
        size = "default",
        as = "div",
        class: className = "",
        children,
    }: {
        size?: "default" | "narrow";
        as?: "div" | "section" | "article" | "main";
        class?: string;
        children: import("svelte").Snippet;
    } = $props();

    const sizeClasses: Record<"default" | "narrow", string> = {
        default: "max-w-[80rem]",
        narrow: "max-w-3xl",
    };

    let classes = $derived(
        `mx-auto w-full px-4 sm:px-6 lg:px-8 ${sizeClasses[size]} ${className}`.trim(),
    );
</script>

<svelte:element this={as} class={classes}>
    {@render children()}
</svelte:element>
