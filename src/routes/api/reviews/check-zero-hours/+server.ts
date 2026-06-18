import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { z } from "zod";
import { setPrivateNoStore } from "$lib/server/cache";
import { checkZeroHours } from "$lib/server/db/queries/mutations";

const checkZeroHoursSchema = z.object({
    courseId: z.number().int().positive(),
});

/**
 * POST /api/reviews/check-zero-hours — check if a course has zero credit hours.
 * Requires authentication (locals.user).
 * Returns { zero: boolean }.
 */
export const POST: RequestHandler = async ({ request, locals, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const body = await request.json().catch(() => null);
    if (!body) {
        error(400, "Invalid JSON body");
    }

    const parsed = checkZeroHoursSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            { error: "Validation failed", details: parsed.error.flatten() },
            { status: 400 },
        );
    }

    const { courseId } = parsed.data;
    const zero = await checkZeroHours(courseId);

    return json({ zero });
};
