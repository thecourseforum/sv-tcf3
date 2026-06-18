import { error, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import {
    getCourseByMnemonicNumber,
    getCourseInstructors,
    getCourseDisciplines,
    getLatestSemesterLabel,
} from "$lib/server/db/queries";
import {
    setPublicCache,
    courseTag,
    subdeptTag,
    deptTag,
} from "$lib/server/cache";

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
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

    // Parse ?latest query param (default true)
    const latestParam = url.searchParams.get("latest");
    const latestOnly = latestParam !== "false";

    const [instructors, disciplines, latestSemesterLabel] = await Promise.all([
        getCourseInstructors(course.id, latestOnly),
        getCourseDisciplines(course.id),
        getLatestSemesterLabel(),
    ]);

    // Parse prerequisites from description
    const prerequisites = parsePrerequisites(course.description);

    setPublicCache(setHeaders, [
        courseTag(course.id),
        subdeptTag(canonicalMnemonic),
        deptTag(course.department.id),
    ]);

    return {
        course,
        instructors,
        disciplines,
        prerequisites,
        latestOnly,
        latestSemesterLabel,
    };
};

/**
 * Extract prerequisite text from course description.
 * tcf2 uses course.compute_pre_req which parses "Prerequisite:" or "Pre-requisite:" from description.
 */
function parsePrerequisites(description: string): string | null {
    if (!description) return null;

    // Match common prerequisite patterns
    const patterns = [
        /(?:Pre-?requisite[s]?:?\s*)(.*?)(?:\.|$)/i,
        /(?:Prereq[s]?:?\s*)(.*?)(?:\.|$)/i,
    ];

    for (const pattern of patterns) {
        const match = description.match(pattern);
        if (match && match[1]?.trim()) {
            return match[1].trim();
        }
    }

    return null;
}
