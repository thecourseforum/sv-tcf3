import type { PageServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";
import { setPublicCache, searchTag } from "$lib/server/cache";
import {
    searchCourses,
    searchInstructors,
    searchSubdepartments,
    type CourseSearchResult,
    type InstructorSearchResult,
    type SubdepartmentSearchResult,
} from "$lib/server/db/queries";

const SEARCH_PAGE_SIZE = 15;

/**
 * GET /search?q=&mode=&page=
 *
 * Full search results page. Anonymous public-cached load.
 * Paginated course results, default tab by average similarity.
 */
export const load: PageServerLoad = async ({ url, setHeaders }) => {
    const q = url.searchParams.get("q")?.trim() ?? "";
    const mode = url.searchParams.get("mode") ?? "courses";
    const page = Math.max(
        1,
        parseInt(url.searchParams.get("page") ?? "1", 10) || 1,
    );

    setPublicCache(setHeaders, [searchTag()], { sMaxAge: 3600 });

    // When q is empty and mode is courses, redirect to /browse
    if (!q && mode !== "clubs") {
        redirect(302, "/browse");
    }

    if (!q) {
        return {
            q,
            mode,
            page,
            totalPages: 1,
            totalCourses: 0,
            defaultTab: "courses" as const,
            results: {
                courses: [] as CourseSearchResult[],
                instructors: [] as InstructorSearchResult[],
                subdepartments: [] as SubdepartmentSearchResult[],
            },
        };
    }

    // Fetch all results; courses with generous limit for pagination total,
    // instructors and subdepartments full
    const [allCourses, instructors, subdepartments] = await Promise.all([
        searchCourses(q, { limit: 200 }),
        searchInstructors(q, { limit: 20 }),
        searchSubdepartments(q, { limit: 10 }),
    ]);

    const totalCourses = allCourses.length;
    const totalPages = Math.max(1, Math.ceil(totalCourses / SEARCH_PAGE_SIZE));
    const offset = (page - 1) * SEARCH_PAGE_SIZE;
    const courses = allCourses.slice(offset, offset + SEARCH_PAGE_SIZE);

    // Determine default active tab by average similarity
    const coursesAvgSim =
        allCourses.length > 0
            ? allCourses.reduce((sum, c) => sum + c.similarity, 0) /
              allCourses.length
            : 0;
    const instructorsAvgSim =
        instructors.length > 0
            ? instructors.reduce((sum, i) => sum + i.similarity, 0) /
              instructors.length
            : 0;

    let defaultTab: "courses" | "instructors" | "departments";
    if (instructorsAvgSim > coursesAvgSim && instructors.length > 0) {
        defaultTab = "instructors";
    } else {
        defaultTab = "courses";
    }

    return {
        q,
        mode,
        page,
        totalPages,
        totalCourses,
        defaultTab,
        results: {
            courses,
            instructors,
            subdepartments,
        },
    };
};
