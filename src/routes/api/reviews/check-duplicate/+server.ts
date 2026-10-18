import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { z } from "zod";
import { setPrivateNoStore } from "$lib/server/cache";
import { checkDuplicateReview } from "$lib/server/db/queries/mutations";

const checkDuplicateSchema = z.object({
    courseId: z.number().int().positive(),
    instructorId: z.number().int().positive(),
    semesterId: z.number().int().positive(),
});

/**
 * POST /api/reviews/check-duplicate — check if a user already reviewed this course-instructor-semester.
 * Requires authentication (locals.user).
 * Returns { duplicate: boolean }.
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

    const parsed = checkDuplicateSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            { error: "Validation failed", details: parsed.error.flatten() },
            { status: 400 },
        );
    }

    const { courseId, instructorId, semesterId } = parsed.data;
    const duplicate = await checkDuplicateReview(
        locals.user.id,
        courseId,
        instructorId,
        semesterId,
    );

    return json({ duplicate });
};
