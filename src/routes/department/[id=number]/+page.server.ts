import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import {
    getDepartmentById,
    listCoursesByDepartment,
} from "$lib/server/db/queries";
import { setPublicCache, deptTag } from "$lib/server/cache";

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
    const id = parseInt(params.id, 10);

    const department = await getDepartmentById(id);
    if (!department) {
        error(404, "Department not found");
    }

    // Read recency toggle: latest defaults to true
    const latest = url.searchParams.get("latest") !== "false";

    const result = await listCoursesByDepartment(id, { latest });

    setPublicCache(setHeaders, [deptTag(id)]);

    return {
        department,
        subdepartments: result.subdepartments,
        total: result.total,
        latest,
    };
};
