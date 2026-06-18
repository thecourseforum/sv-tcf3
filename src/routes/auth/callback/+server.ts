import { redirect } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

/**
 * GET /auth/callback — legacy Cognito hosted-UI callback compatibility.
 *
 * We no longer use the hosted UI, so this just redirects to the login page
 * (or home) so old bookmarks/links don't 404.
 */
export const GET: RequestHandler = async () => {
    redirect(302, "/auth/login");
};
