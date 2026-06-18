import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { setPrivateNoStore } from "$lib/server/cache";
import { getInstructorsForCourseSemester } from "$lib/server/db/queries/mutations";

/**
 * GET /api/reviews/instructors?course=<courseId>&semester=<semesterId> — get instructors for a course+semester.
 * Used by the review form cascade (behind auth).
 * Private, no-store since it's part of the write form flow.
 */
export const GET: RequestHandler = async ({ url, locals, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const courseIdStr = url.searchParams.get("course");
    const semesterIdStr = url.searchParams.get("semester");

    if (!courseIdStr) {
        error(400, "Missing course query parameter");
    }
    if (!semesterIdStr) {
        error(400, "Missing semester query parameter");
    }

    const courseId = parseInt(courseIdStr, 10);
    const semesterId = parseInt(semesterIdStr, 10);

    if (isNaN(courseId) || courseId <= 0) {
        error(400, "Invalid course ID");
    }
    if (isNaN(semesterId) || semesterId <= 0) {
        error(400, "Invalid semester ID");
    }

    const instructors = await getInstructorsForCourseSemester(
        courseId,
        semesterId,
    );

    return json({ instructors });
};
