<script lang="ts">
    import LegalPage from "./LegalPage.svelte";

    let {
        title = "Privacy Policy",
        subtitle = "Last updated: January 15, 2025",
    }: {
        title?: string;
        subtitle?: string;
    } = $props();
</script>

<LegalPage {title} {subtitle}>
    {#snippet contentSlot()}
        <h2>Information We Collect</h2>
        <p>
            We collect information you provide directly to us, such as when you
            create an account or submit a review.
        </p>
        <ul>
            <li>Provide and improve our services</li>
            <li>Send you technical notices</li>
        </ul>
        <h3>Third-Party Services</h3>
        <p>
            If you have questions, please <a href="/contact">contact us</a>.
        </p>
    {/snippet}
</LegalPage>
