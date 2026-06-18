import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { setPrivateNoStore } from "$lib/server/cache";
import { getSemestersForCourse } from "$lib/server/db/queries/mutations";

/**
 * GET /api/reviews/semesters?course=<courseId> — get semesters for a course.
 * Used by the review form cascade (behind auth).
 * Private, no-store since it's part of the write form flow.
 */
export const GET: RequestHandler = async ({ url, locals, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const courseIdStr = url.searchParams.get("course");
    if (!courseIdStr) {
        error(400, "Missing course query parameter");
    }

    const courseId = parseInt(courseIdStr, 10);
    if (isNaN(courseId) || courseId <= 0) {
        error(400, "Invalid course ID");
    }

    const semesters = await getSemestersForCourse(courseId);

    return json({ semesters });
};
