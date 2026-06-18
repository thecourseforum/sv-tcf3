import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import {
    setPrivateNoStore,
    purgeTags,
    tagsForReviewWrite,
} from "$lib/server/cache";
import { deleteReview } from "$lib/server/db/queries/mutations";

/**
 * POST /api/reviews/[reviewId]/delete — delete own review.
 * Requires authentication (locals.user). Verifies ownership.
 * On success: purges cache tags and returns 200.
 */
export const POST: RequestHandler = async ({ params, locals, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const reviewId = parseInt(params.reviewId, 10);
    if (isNaN(reviewId) || reviewId <= 0) {
        error(400, "Invalid review ID");
    }

    const result = await deleteReview(reviewId, locals.user.id);
    if (!result) {
        error(404, "Review not found or not owned by you");
    }

    // Purge affected cache tags
    await purgeTags(
        tagsForReviewWrite({
            courseId: result.courseId,
            instructorId: result.instructorId,
            subdeptMnemonic: result.subdeptMnemonic,
            deptId: result.deptId,
            userId: String(locals.user.id),
        }),
    );

    return json({ success: true });
};
