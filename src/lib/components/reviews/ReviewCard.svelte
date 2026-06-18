<script lang="ts">
    import VoteButtons from "$lib/components/reviews/VoteButtons.svelte";
    import Icon from "$lib/components/ui/Icon.svelte";
    import { getRatingColorClass } from "$lib/utils/rating-colors";
    import type { RatingScale } from "$lib/utils/rating-colors";

    export interface ReviewData {
        id: string;
        authorName: string;
        semester: string;
        createdAt: string;
        text?: string | null;
        instructor?: number | null;
        difficulty?: number | null;
        rating?: number | null;
        enjoyability?: number | null;
        recommendability?: number | null;
        amountReading?: number | null;
        amountWriting?: number | null;
        amountGroup?: number | null;
        amountHomework?: number | null;
        totalHours?: number | null;
        grade?: string | null;
        sumVotes: number;
    }

    let {
        review,
        subjectLink,
        categoryLabels = { instructor: "Instructor", difficulty: "Difficulty" },
        isOwned = false,
        userVote = 0,
        onVote,
        onDelete,
    }: {
        review: ReviewData;
        subjectLink?: { href: string; label: string };
        categoryLabels?: { instructor: string; difficulty: string };
        isOwned?: boolean;
        userVote?: -1 | 0 | 1;
        onVote?: (id: string, action: "upvote" | "downvote") => void;
        onDelete?: (id: string) => void;
    } = $props();

    function handleVote(reviewId: string, action: "upvote" | "downvote") {
        onVote?.(reviewId, action);
    }

    function handleDelete() {
        onDelete?.(review.id);
    }

    interface CategoryItem {
        label: string;
        value: number;
        scale: RatingScale;
    }

    let categories = $derived(
        (
            [
                review.rating != null
                    ? {
                          label: "Rating",
                          value: review.rating,
                          scale: "rating" as RatingScale,
                      }
                    : null,
                review.instructor != null
                    ? {
                          label: categoryLabels.instructor,
                          value: review.instructor,
                          scale: "rating" as RatingScale,
                      }
                    : null,
                review.difficulty != null
                    ? {
                          label: categoryLabels.difficulty,
                          value: review.difficulty,
                          scale: "difficulty" as RatingScale,
                      }
                    : null,
                review.enjoyability != null
                    ? {
                          label: "Enjoyability",
                          value: review.enjoyability,
                          scale: "rating" as RatingScale,
                      }
                    : null,
                review.recommendability != null
                    ? {
                          label: "Recommend",
                          value: review.recommendability,
                          scale: "rating" as RatingScale,
                      }
                    : null,
            ] as (CategoryItem | null)[]
        ).filter((item): item is CategoryItem => item !== null),
    );

    let workloadItems = $derived(
        [
            review.amountHomework != null
                ? { label: "Homework", value: review.amountHomework }
                : null,
            review.amountReading != null
                ? { label: "Reading", value: review.amountReading }
                : null,
            review.amountWriting != null
                ? { label: "Writing", value: review.amountWriting }
                : null,
            review.amountGroup != null
                ? { label: "Group Work", value: review.amountGroup }
                : null,
            review.totalHours != null
                ? { label: "Hours/Week", value: review.totalHours }
                : null,
        ].filter(
            (item): item is { label: string; value: number } => item !== null,
        ),
    );
</script>

<article
    class="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl p-5 flex flex-col gap-4"
    aria-label="Review by {review.authorName}"
>
    <!-- Header: author, semester, subject link, date -->
    <header class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span class="font-medium text-[var(--fg)]">{review.authorName}</span>
        <span class="text-[var(--fg-muted)]">{review.semester}</span>
        {#if subjectLink}
            <a
                href={subjectLink.href}
                class="text-[var(--primary)] hover:underline font-medium"
            >
                {subjectLink.label}
            </a>
        {/if}
        {#if review.grade}
            <span class="text-[var(--fg-muted)]">Grade: {review.grade}</span>
        {/if}
        <time
            class="ml-auto text-[var(--fg-subtle)] text-xs"
            datetime={review.createdAt}
        >
            {review.createdAt}
        </time>
    </header>

    <!-- Category ratings grid -->
    {#if categories.length > 0}
        <div class="flex flex-wrap gap-3">
            {#each categories as cat}
                <div class="flex items-center gap-1.5 text-sm">
                    <span class="text-[var(--fg-muted)]">{cat.label}</span>
                    <span
                        class="font-semibold {getRatingColorClass(
                            cat.value,
                            cat.scale,
                        )}"
                    >
                        {cat.value?.toFixed(0)}/5
                    </span>
                </div>
            {/each}
        </div>
    {/if}

    <!-- Workload items -->
    {#if workloadItems.length > 0}
        <div class="flex flex-wrap gap-3 text-sm text-[var(--fg-muted)]">
            {#each workloadItems as item}
                <span
                    >{item.label}:
                    <span class="font-medium text-[var(--fg)]"
                        >{item.value}</span
                    ></span
                >
            {/each}
        </div>
    {/if}

    <!-- Body text -->
    {#if review.text}
        <p class="text-sm text-[var(--fg)] leading-relaxed whitespace-pre-line">
            {review.text}
        </p>
    {/if}

    <!-- Footer: votes + owned actions -->
    <footer
        class="flex items-center justify-between pt-1 border-t border-[var(--border)]"
    >
        <VoteButtons
            reviewId={review.id}
            sumVotes={review.sumVotes}
            {userVote}
            onVote={handleVote}
        />

        {#if isOwned && onDelete}
            <button
                type="button"
                class="inline-flex items-center gap-1.5 text-sm text-[var(--danger)] hover:bg-red-500/10 rounded px-2 py-1 transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                aria-label="Delete review"
                onclick={handleDelete}
            >
                <Icon name="Trash2" size="sm" ariaHidden={true} />
                <span>Delete</span>
            </button>
        {/if}
    </footer>
</article>
