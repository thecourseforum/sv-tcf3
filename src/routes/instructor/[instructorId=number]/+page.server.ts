import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { getInstructorById } from "$lib/server/db/queries";
import { setPublicCache, instructorTag } from "$lib/server/cache";

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
    const id = parseInt(params.instructorId, 10);

    const latest = url.searchParams.get("latest") !== "false";
    const page = Math.max(
        1,
        parseInt(url.searchParams.get("page") ?? "1", 10) || 1,
    );

    const instructor = await getInstructorById(id, { latest, page });
    if (!instructor) {
        error(404, "Instructor not found");
    }

    setPublicCache(setHeaders, [instructorTag(id)]);

    return { instructor, latest, page };
};
