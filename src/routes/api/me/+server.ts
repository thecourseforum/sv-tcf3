import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { setPrivateNoStore } from "$lib/server/cache";
import { getMePersonalization } from "$lib/server/db/queries";

/**
 * GET /api/me — donut-hole personalization endpoint.
 *
 * Always returns private, no-store. Never cached publicly.
 * If not authenticated, returns anonymous shape.
 * If authenticated, returns user info, votes, and owned review IDs
 * (optionally scoped to a set of reviewIds from the query string).
 */
export const GET: RequestHandler = async ({ locals, url, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        return json({
            isAuthenticated: false,
            user: null,
            votes: {},
            ownedReviewIds: [],
        });
    }

    // Parse optional reviewIds query param for scoped personalization
    const reviewIdsParam = url.searchParams.get("reviewIds");
    let reviewIds: number[] | undefined;
    if (reviewIdsParam) {
        reviewIds = reviewIdsParam
            .split(",")
            .map((s) => parseInt(s, 10))
            .filter((n) => !isNaN(n));
        if (reviewIds.length === 0) reviewIds = undefined;
    }

    const data = await getMePersonalization(locals.user.id, reviewIds);

    if (!data) {
        // User exists in locals but not in DB (edge case: deleted user)
        return json({
            isAuthenticated: false,
            user: null,
            votes: {},
            ownedReviewIds: [],
        });
    }

    return json({
        isAuthenticated: true,
        user: data.user,
        votes: data.votes,
        ownedReviewIds: data.ownedReviewIds,
    });
};
