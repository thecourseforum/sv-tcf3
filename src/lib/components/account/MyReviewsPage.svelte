<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import ReviewStatCard from "$lib/components/account/ReviewStatCard.svelte";
    import ReviewCard from "$lib/components/reviews/ReviewCard.svelte";
    import type { ReviewData } from "$lib/components/reviews/ReviewCard.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";

    export interface UserReview extends ReviewData {
        subjectHref: string;
        subjectLabel: string;
    }

    export interface PaginatedList<T> {
        items: T[];
        currentPage: number;
        totalPages: number;
    }

    let {
        totalReviewsWritten = 0,
        totalReviewUpvotes = 0,
        averageReviewRating = null,
        reviews = { items: [], currentPage: 1, totalPages: 1 },
        mode = "courses",
        me = ANONYMOUS_ME,
        onPageChange,
        onVote,
        onDelete,
    }: {
        totalReviewsWritten?: number;
        totalReviewUpvotes?: number;
        averageReviewRating?: number | null;
        reviews?: PaginatedList<UserReview>;
        mode?: "courses" | "clubs";
        me?: MePersonalization;
        onPageChange?: (page: number) => void;
        onVote?: (id: string, action: "upvote" | "downvote") => void;
        onDelete?: (id: string) => void;
    } = $props();

    let formattedAverage = $derived(
        averageReviewRating != null ? averageReviewRating.toFixed(1) : "—",
    );

    let isAuthenticated = $derived(me.isAuthenticated);

    function handlePageChange(page: number) {
        onPageChange?.(page);
    }

    function handleVote(id: string, action: "upvote" | "downvote") {
        onVote?.(id, action);
    }

    function handleDelete(id: string) {
        onDelete?.(id);
    }
</script>

<section class="mx-auto max-w-4xl px-4 py-8" aria-label="My Reviews">
    {#if !isAuthenticated}
        <div class="text-center py-16">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">My Reviews</h1>
            <p class="mt-2 text-sm text-[var(--fg-muted)]">
                Sign in to view your reviews.
            </p>
        </div>
    {:else}
        <h1 class="text-2xl font-semibold text-[var(--fg)] mb-6">My Reviews</h1>

        <!-- Stats row -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <ReviewStatCard label="Total Reviews" value={totalReviewsWritten} />
            <ReviewStatCard
                label="Upvotes Received"
                value={totalReviewUpvotes}
            />
            <ReviewStatCard label="Average Rating" value={formattedAverage} />
        </div>

        <!-- Reviews list -->
        {#if reviews.items.length === 0}
            <div
                class="text-center py-12 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl"
            >
                <p class="text-lg font-medium text-[var(--fg)]">
                    No reviews yet
                </p>
                <p class="mt-1 text-sm text-[var(--fg-muted)]">
                    {mode === "courses"
                        ? "Start reviewing courses to see them here."
                        : "Start reviewing clubs to see them here."}
                </p>
            </div>
        {:else}
            <div class="flex flex-col gap-4">
                {#each reviews.items as review (review.id)}
                    <ReviewCard
                        {review}
                        subjectLink={{
                            href: review.subjectHref,
                            label: review.subjectLabel,
                        }}
                        isOwned={me.ownedReviewIds.has(review.id)}
                        userVote={me.votes[review.id] ?? 0}
                        onVote={handleVote}
                        onDelete={handleDelete}
                    />
                {/each}
            </div>

            <!-- Pagination -->
            {#if reviews.totalPages > 1}
                <div class="mt-8 flex justify-center">
                    <Pagination
                        currentPage={reviews.currentPage}
                        totalPages={reviews.totalPages}
                        baseHref="?tab=reviews"
                        ariaLabel="Reviews pagination"
                        onPageChange={handlePageChange}
                    />
                </div>
            {/if}
        {/if}
    {/if}
</section>
