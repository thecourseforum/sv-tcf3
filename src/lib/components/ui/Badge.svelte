<script lang="ts">
    import type { Snippet } from "svelte";

    let {
        variant = "default",
        children,
    }: {
        variant?:
            | "default"
            | "primary"
            | "accent"
            | "success"
            | "warning"
            | "danger";
        children: Snippet;
    } = $props();

    const variantClasses: Record<string, string> = {
        default:
            "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
        primary:
            "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
        accent: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400",
        success:
            "bg-green-500/15 text-green-600 dark:bg-green-500/20 dark:text-green-500",
        warning:
            "bg-yellow-500/15 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-500",
        danger: "bg-red-500/15 text-red-600 dark:bg-red-500/20 dark:text-red-500",
    };
</script>

<span
    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium {variantClasses[
        variant
    ]}"
>
    {@render children()}
</span>
