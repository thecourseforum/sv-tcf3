import type { PageServerLoad } from "./$types";
import { setPublicCache, browseTag } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { sql } from "drizzle-orm";

/**
 * Landing page load — anonymous, publicly cached.
 *
 * Loads a handful of recent review snippets for the spotlight marquee.
 * Does NOT read cookies/session (donut-hole rule).
 */
export const load: PageServerLoad = async ({ setHeaders }) => {
    setPublicCache(setHeaders, [browseTag()]);

    // Fetch a few recent non-empty review snippets for the marquee
    let spotlightReviews: Array<{
        href: string;
        text: string;
        source: string;
    }> = [];

    try {
        const rows = await db.execute<{
            text: string;
            course_mnemonic: string;
            course_number: number;
            course_title: string;
        }>(sql`
            SELECT
                r.text,
                sd.mnemonic AS course_mnemonic,
                c.number AS course_number,
                c.title AS course_title
            FROM review r
            JOIN course c ON c.id = r.course_id
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE r.hidden = false
              AND r.text != ''
              AND LENGTH(r.text) >= 30
            ORDER BY r.created DESC
            LIMIT 8
        `);

        spotlightReviews = rows.map((r) => ({
            href: `/${r.course_mnemonic}/${r.course_number}`,
            text: r.text.length > 200 ? r.text.slice(0, 197) + "..." : r.text,
            source: `${r.course_mnemonic} ${r.course_number} — ${r.course_title}`,
        }));
    } catch {
        // If the query fails (e.g. empty DB), the landing page still renders fine
        spotlightReviews = [];
    }

    return { spotlightReviews };
};
