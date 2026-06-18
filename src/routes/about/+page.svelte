<script lang="ts">
    import AboutPage from "$lib/components/about/AboutPage.svelte";

    let { data } = $props();
</script>

<svelte:head>
    <title>About | theCourseForum</title>
    <meta
        name="description"
        content="Learn about theCourseForum — built by students, for students at the University of Virginia."
    />
</svelte:head>

<AboutPage
    executiveTeam={data.executiveTeam}
    engineeringTeam={data.engineeringTeam}
    designTeam={data.designTeam}
    marketingTeam={data.marketingTeam}
    founders={data.founders}
    contributors={data.contributors}
/>
