<script lang="ts">
    import LandingPage from "$lib/components/landing/LandingPage.svelte";

    let { data } = $props();
</script>

<LandingPage
    modeNoun={data.modeNoun}
    spotlightReviews={data.spotlightReviews}
/>
