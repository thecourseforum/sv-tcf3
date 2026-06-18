<script lang="ts">
    import "../app.css";
    import { page } from "$app/state";
    import AppLayout from "$lib/components/layout/AppLayout.svelte";

    let { children } = $props();

    let currentRoute = $derived(page.url.pathname);
</script>

<AppLayout {currentRoute}>
    {@render children()}
</AppLayout>
