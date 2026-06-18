import type { PageServerLoad } from "./$types";
import { setPublicCache, globalTag } from "$lib/server/cache";

/**
 * Privacy page — fully static/anonymous.
 * Long cache with globalTag (only purged on full cache bust).
 */
export const load: PageServerLoad = async ({ setHeaders }) => {
    setPublicCache(setHeaders, [globalTag()], { sMaxAge: 604800 });
    return {};
};
