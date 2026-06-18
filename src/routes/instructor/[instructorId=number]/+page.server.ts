import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { getInstructorById } from "$lib/server/db/queries";
import { setPublicCache, instructorTag } from "$lib/server/cache";

export const load: PageServerLoad = async ({ params, setHeaders }) => {
    const id = parseInt(params.instructorId, 10);

    const instructor = await getInstructorById(id);
    if (!instructor) {
        error(404, "Instructor not found");
    }

    setPublicCache(setHeaders, [instructorTag(id)]);

    return { instructor };
};
