import type { PageServerLoad } from "./$types";
import { setPublicCache, searchTag } from "$lib/server/cache";
import { searchAll } from "$lib/server/db/queries";

/**
 * GET /search?q=&page=
 *
 * Full search results page. Anonymous public-cached load.
 * Runs searchAll with generous limits for the full results view.
 * Cache is public but with a shorter s-maxage (1 hour) since search
 * aggregates change with review writes and are broadly tagged.
 */
export const load: PageServerLoad = async ({ url, setHeaders }) => {
    const q = url.searchParams.get("q")?.trim() ?? "";
    const mode = url.searchParams.get("mode") ?? "courses";

    setPublicCache(setHeaders, [searchTag()], { sMaxAge: 3600 });

    if (!q) {
        return {
            q,
            mode,
            results: {
                courses: [],
                instructors: [],
                subdepartments: [],
            },
        };
    }

    const results = await searchAll(q, {
        courseLimit: 20,
        instructorLimit: 20,
        subdeptLimit: 10,
    });

    return {
        q,
        mode,
        results,
    };
};
