import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { signIn, setSession } from "$lib/server/auth";
import { setPrivateNoStore } from "$lib/server/cache";

export const load: PageServerLoad = async ({ setHeaders }) => {
    setPrivateNoStore(setHeaders);
    return {};
};

export const actions: Actions = {
    default: async ({ request, cookies, url, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const email = (formData.get("email") as string)?.trim() ?? "";
        const password = (formData.get("password") as string) ?? "";

        if (!email || !password) {
            return fail(400, {
                error: "Email and password are required.",
                email,
            });
        }

        const result = await signIn(email, password);

        if (!result.ok) {
            if (result.code === "USER_NOT_CONFIRMED") {
                redirect(
                    303,
                    `/auth/verify?username=${encodeURIComponent(email)}`,
                );
            }
            return fail(401, { error: result.message, email });
        }

        if ("challenge" in result) {
            // Challenge flow (MFA, new password) — not implemented in v1
            return fail(400, {
                error: "Additional verification required. Please contact support.",
                email,
            });
        }

        setSession(cookies, result.tokens);

        const redirectTo = url.searchParams.get("redirectTo") ?? "/";
        redirect(303, redirectTo);
    },
};
