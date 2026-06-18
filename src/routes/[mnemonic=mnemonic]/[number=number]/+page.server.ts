import { error, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import {
    getCourseByMnemonicNumber,
    getCourseInstructors,
    getCourseGrades,
} from "$lib/server/db/queries";
import {
    setPublicCache,
    courseTag,
    subdeptTag,
    deptTag,
} from "$lib/server/cache";

export const load: PageServerLoad = async ({ params, setHeaders }) => {
    const canonicalMnemonic = params.mnemonic.toUpperCase();

    // 301 to canonical uppercase if request mnemonic differs
    if (params.mnemonic !== canonicalMnemonic) {
        redirect(301, `/${canonicalMnemonic}/${params.number}`);
    }

    const number = parseInt(params.number, 10);
    const course = await getCourseByMnemonicNumber(canonicalMnemonic, number);

    if (!course) {
        error(404, { message: "Course not found" });
    }

    const [instructors, grades] = await Promise.all([
        getCourseInstructors(course.id),
        getCourseGrades(course.id),
    ]);

    setPublicCache(setHeaders, [
        courseTag(course.id),
        subdeptTag(canonicalMnemonic),
        deptTag(course.department.id),
    ]);

    return {
        course,
        instructors,
        grades,
    };
};
