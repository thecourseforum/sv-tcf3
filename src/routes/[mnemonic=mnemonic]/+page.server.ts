import { error, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { listCoursesBySubdepartment } from "$lib/server/db/queries";
import { setPublicCache, subdeptTag } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { subdepartments } from "$lib/server/db/schema";
import { eq } from "drizzle-orm";

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
    const mnemonic = params.mnemonic;
    const upperMnemonic = mnemonic.toUpperCase();

    // Canonical URL is UPPERCASE; redirect if lowercase/mixed-case
    if (mnemonic !== upperMnemonic) {
        const target = `/${upperMnemonic}${url.search}`;
        redirect(301, target);
    }

    // Verify the subdepartment exists and get its name
    const [subdept] = await db
        .select({ id: subdepartments.id, name: subdepartments.name })
        .from(subdepartments)
        .where(eq(subdepartments.mnemonic, upperMnemonic))
        .limit(1);

    if (!subdept) {
        error(404, "Subject not found");
    }

    // Load paginated courses for this subdepartment
    const page = parseInt(url.searchParams.get("page") ?? "1", 10);
    const validPage = Number.isFinite(page) && page >= 1 ? page : 1;

    const result = await listCoursesBySubdepartment(upperMnemonic, {
        page: validPage,
    });

    setPublicCache(setHeaders, [subdeptTag(upperMnemonic)]);

    return {
        mnemonic: upperMnemonic,
        subdepartmentName: subdept.name,
        courses: result,
    };
};
