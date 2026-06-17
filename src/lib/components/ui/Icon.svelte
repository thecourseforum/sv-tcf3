<script lang="ts">
    import { icons } from "@lucide/svelte";
    import type { Component } from "svelte";

    let {
        name,
        size = "md",
        class: className = "",
        ariaHidden = true,
    }: {
        name: string;
        size?: "xs" | "sm" | "md" | "lg" | number;
        class?: string;
        ariaHidden?: boolean;
    } = $props();

    const sizeMap: Record<string, number> = {
        xs: 12,
        sm: 16,
        md: 20,
        lg: 24,
    };

    let pixelSize = $derived(typeof size === "number" ? size : sizeMap[size]);

    let IconComponent = $derived(
        (icons as Record<string, Component<any>>)[name] ?? null,
    );
</script>

{#if IconComponent}
    <IconComponent
        size={pixelSize}
        class={className}
        aria-hidden={ariaHidden}
        aria-label={ariaHidden ? undefined : name}
    />
{/if}
