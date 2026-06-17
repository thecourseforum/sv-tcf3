import type { ParamMatcher } from "@sveltejs/kit";

export const match = ((param: string) => {
    return /^[A-Z]{1,5}$/i.test(param);
}) satisfies ParamMatcher;
