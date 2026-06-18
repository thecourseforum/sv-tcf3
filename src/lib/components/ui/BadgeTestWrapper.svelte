<script lang="ts">
    import Badge from "./Badge.svelte";

    let {
        variant = "default",
        text = "",
    }: {
        variant?:
            | "default"
            | "primary"
            | "accent"
            | "success"
            | "warning"
            | "danger";
        text: string;
    } = $props();
</script>

<Badge {variant}>
    {text}
</Badge>
