import { redirect } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { globalSignOut, clearSession } from "$lib/server/auth";

/**
 * POST /auth/logout — sign out the user.
 *
 * 1. Attempt globalSignOut (best-effort, may fail if token expired).
 * 2. Clear all session cookies.
 * 3. Redirect to /.
 */
export const POST: RequestHandler = async ({ cookies }) => {
    const accessToken = cookies.get("tcf_access_token");

    if (accessToken) {
        // Best-effort: invalidate tokens at Cognito
        await globalSignOut(accessToken).catch(() => {
            // Swallow — stale token is fine, we clear cookies anyway
        });
    }

    clearSession(cookies);
    redirect(303, "/");
};
