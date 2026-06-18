import { redirect, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { sql } from "drizzle-orm";
import { eq } from "drizzle-orm";
import {
    setPrivateNoStore,
    purgeTags,
    userReviewsTag,
    courseTag,
    instructorTag,
    courseInstructorTag,
    subdeptTag,
    searchTag,
    browseTag,
} from "$lib/server/cache";
import { globalSignOut, clearSession } from "$lib/server/auth";
import { db } from "$lib/server/db/index.js";
import { users, reviews, votes } from "$lib/server/db/schema.js";

/**
 * POST /api/profile/delete — permanently delete the authenticated user's account.
 *
 * 1. Gather review context for cache purging (best-effort).
 * 2. Delete votes by this user.
 * 3. Delete votes on this user's reviews.
 * 4. Delete the user's reviews.
 * 5. Delete the user row.
 * 6. Clear session cookies + best-effort globalSignOut.
 * 7. Redirect to /.
 */
export const POST: RequestHandler = async ({ locals, cookies, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const userId = locals.user.id;

    // ─── Gather cache tags before deletion (best-effort) ─────────────────────
    // Find distinct course/instructor pairs from user's reviews for targeted purging
    let tagsToPurge: string[] = [
        userReviewsTag(String(userId)),
        searchTag(),
        browseTag(),
    ];

    try {
        const reviewContextRows = await db.execute<{
            course_id: number | null;
            instructor_id: number | null;
            mnemonic: string | null;
        }>(sql`
            SELECT DISTINCT
                r.course_id,
                r.instructor_id,
                sd.mnemonic
            FROM review r
            LEFT JOIN course c ON c.id = r.course_id
            LEFT JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE r.user_id = ${userId}
        `);

        for (const row of reviewContextRows) {
            if (row.course_id != null) {
                tagsToPurge.push(courseTag(row.course_id));
            }
            if (row.instructor_id != null) {
                tagsToPurge.push(instructorTag(row.instructor_id));
            }
            if (row.course_id != null && row.instructor_id != null) {
                tagsToPurge.push(
                    courseInstructorTag(row.course_id, row.instructor_id),
                );
            }
            if (row.mnemonic) {
                tagsToPurge.push(subdeptTag(row.mnemonic));
            }
        }
    } catch {
        // Best-effort: if gathering tags fails, we still delete the account
    }

    // ─── Delete data ─────────────────────────────────────────────────────────
    // Delete votes cast by this user
    await db.delete(votes).where(eq(votes.userId, userId));

    // Delete votes on this user's reviews
    await db.execute(sql`
        DELETE FROM vote
        WHERE review_id IN (SELECT id FROM review WHERE user_id = ${userId})
    `);

    // Delete the user's reviews
    await db.delete(reviews).where(eq(reviews.userId, userId));

    // Delete the user row
    await db.delete(users).where(eq(users.id, userId));

    // ─── Cache purge (best-effort) ───────────────────────────────────────────
    // Deduplicate tags
    tagsToPurge = [...new Set(tagsToPurge)];
    await purgeTags(tagsToPurge).catch(() => {});

    // ─── Sign out + clear session ────────────────────────────────────────────
    const accessToken = cookies.get("tcf_access_token");
    if (accessToken) {
        await globalSignOut(accessToken).catch(() => {
            // Best-effort: token may already be invalid
        });
    }

    clearSession(cookies);

    redirect(303, "/");
};
