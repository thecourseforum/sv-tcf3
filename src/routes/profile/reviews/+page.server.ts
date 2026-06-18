import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { setPrivateNoStore } from "$lib/server/cache";
import { getReviewsByUser } from "$lib/server/db/queries";

/**
 * /profile/reviews — My Reviews (PRIVATE page).
 *
 * Requires authentication. Loads the user's own reviews with pagination
 * and summary stats. Never cached (private, no-store).
 */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
    if (!locals.user) {
        redirect(302, "/auth/login");
    }

    setPrivateNoStore(setHeaders);

    const page = Math.max(
        1,
        parseInt(url.searchParams.get("page") ?? "1", 10) || 1,
    );

    const result = await getReviewsByUser(locals.user.id, { page });

    return {
        reviews: {
            items: result.items,
            currentPage: result.page,
            totalPages: result.totalPages,
        },
        totalReviewsWritten: result.summaryStats.totalReviews,
        totalReviewUpvotes: result.summaryStats.totalUpvotes,
        averageReviewRating: result.summaryStats.averageRating,
    };
};
