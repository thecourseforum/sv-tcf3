import type { LayoutServerLoad } from "./$types";

/**
 * Root layout load — returns ONLY anonymous global data.
 *
 * DONUT-HOLE: Do NOT return locals.user here. Public pages must be
 * byte-identical for all users. Auth state is hydrated client-side
 * via the /api/me endpoint + the logged_in hint cookie.
 */
export const load: LayoutServerLoad = async () => {
    // Keep layout data minimal and anonymous.
    // Client derives currentRoute from $app/state page.url.pathname.
    return {};
};
