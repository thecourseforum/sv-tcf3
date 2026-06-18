import { error, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { listCoursesBySubdepartment } from "$lib/server/db/queries";
import { setPublicCache, subdeptTag } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { subdepartments, departments, schools } from "$lib/server/db/schema";
import { eq } from "drizzle-orm";

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
    const mnemonic = params.mnemonic;
    const upperMnemonic = mnemonic.toUpperCase();

    // Canonical URL is UPPERCASE; redirect if lowercase/mixed-case
    if (mnemonic !== upperMnemonic) {
        const target = `/${upperMnemonic}${url.search}`;
        redirect(301, target);
    }

    // Verify the subdepartment exists and get its name + school name
    const rows = await db
        .select({
            id: subdepartments.id,
            name: subdepartments.name,
            schoolName: schools.name,
        })
        .from(subdepartments)
        .innerJoin(departments, eq(subdepartments.departmentId, departments.id))
        .innerJoin(schools, eq(departments.schoolId, schools.id))
        .where(eq(subdepartments.mnemonic, upperMnemonic))
        .limit(1);

    if (rows.length === 0) {
        error(404, "Subject not found");
    }

    const subdept = rows[0];

    // Read recency toggle: latest defaults to true
    const latest = url.searchParams.get("latest") !== "false";

    // Load paginated courses for this subdepartment
    const page = parseInt(url.searchParams.get("page") ?? "1", 10);
    const validPage = Number.isFinite(page) && page >= 1 ? page : 1;

    const result = await listCoursesBySubdepartment(upperMnemonic, {
        page: validPage,
        latest,
    });

    setPublicCache(setHeaders, [subdeptTag(upperMnemonic)]);

    return {
        mnemonic: upperMnemonic,
        subdepartmentName: subdept.name,
        schoolName: subdept.schoolName,
        courses: result,
        latest,
    };
};
