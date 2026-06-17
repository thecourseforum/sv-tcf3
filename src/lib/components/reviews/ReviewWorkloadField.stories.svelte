<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import ReviewWorkloadField from "./ReviewWorkloadField.svelte";

    const { Story } = defineMeta({
        title: "reviews/ReviewWorkloadField",
        component: ReviewWorkloadField,
        tags: ["autodocs"],
    });

    type StoryArgs = ComponentProps<typeof ReviewWorkloadField>;
</script>

<Story
    name="Default"
    args={{
        name: "workload",
        label: "Weekly workload (hours)",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="FilledValue5"
    args={{
        name: "workload",
        label: "Weekly workload (hours)",
        value: 5,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="AtMax"
    args={{
        name: "workload",
        label: "Weekly workload (hours)",
        value: 40,
        max: 40,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Disabled"
    args={{
        name: "workload",
        label: "Weekly workload (hours)",
        value: 3,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <fieldset disabled>
                <ReviewWorkloadField {...args} />
            </fieldset>
        </div>
    {/snippet}
</Story>

<Story
    name="ClubModeLabel"
    args={{
        name: "club_hours",
        label: "Hours per week for this club",
        value: 2,
        max: 20,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>
