<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import ReviewRatingGroup from "./ReviewRatingGroup.svelte";

    type Props = ComponentProps<typeof ReviewRatingGroup>;

    const { Story } = defineMeta({
        title: "reviews/ReviewRatingGroup",
        component: ReviewRatingGroup,
        tags: ["autodocs"],
    });
</script>

<Story
    name="DefaultValue3"
    args={{ name: "instructor", label: "Instructor", value: 3 }}
>
    {#snippet template(args: Props)}
        <div class="p-6 bg-[var(--bg-elevated)] rounded-xl max-w-md">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="SelectedValue1"
    args={{ name: "enjoyability", label: "Enjoyability", value: 1 }}
>
    {#snippet template(args: Props)}
        <div class="p-6 bg-[var(--bg-elevated)] rounded-xl max-w-md">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="SelectedValue5"
    args={{ name: "difficulty", label: "Difficulty", value: 5 }}
>
    {#snippet template(args: Props)}
        <div class="p-6 bg-[var(--bg-elevated)] rounded-xl max-w-md">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Disabled"
    args={{ name: "recommend", label: "Recommend", value: 4, disabled: true }}
>
    {#snippet template(args: Props)}
        <div class="p-6 bg-[var(--bg-elevated)] rounded-xl max-w-md">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="CustomLabel"
    args={{ name: "custom_field", label: "Would Take Again" }}
>
    {#snippet template(args: Props)}
        <div class="p-6 bg-[var(--bg-elevated)] rounded-xl max-w-md">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>
