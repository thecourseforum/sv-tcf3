<script lang="ts">
    import Button from "./Button.svelte";

    let {
        text = "Click me",
        variant = "primary",
        size = "md",
        href,
        disabled = false,
        loading = false,
        fullWidth = false,
        iconOnly = false,
        type = "button",
        "aria-label": ariaLabel,
        onclick,
    }: {
        text?: string;
        variant?:
            | "primary"
            | "secondary"
            | "ghost"
            | "accent"
            | "danger"
            | "link";
        size?: "sm" | "md" | "lg" | "xl";
        href?: string;
        disabled?: boolean;
        loading?: boolean;
        fullWidth?: boolean;
        iconOnly?: boolean;
        type?: "button" | "submit" | "reset";
        "aria-label"?: string;
        onclick?: (e: MouseEvent) => void;
    } = $props();
</script>

<Button
    {variant}
    {size}
    {href}
    {disabled}
    {loading}
    {fullWidth}
    {iconOnly}
    {type}
    aria-label={ariaLabel}
    {onclick}
>
    {text}
</Button>
