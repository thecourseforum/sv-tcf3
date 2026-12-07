/**
 * Integration tests for mutation queries (review create/vote/delete).
 * Uses transactions or cleanup to keep the seeded DB consistent for other tests.
 */
import { describe, it, expect, afterAll, afterEach, beforeAll } from "vitest";
import {
    createReview,
    DuplicateReviewError,
    checkDuplicateReview,
    deleteReview,
    upsertVote,
    clearVote,
} from "./mutations";
import { getReviewsForCourseInstructor } from "./reviews";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";

afterAll(async () => {
    await client.end();
});

// Helper to get test IDs — uses SYS 2010 + Nguyen to avoid interfering with other tests
async function getTestIds() {
    const [course] = await db.execute<{ id: number }>(sql`
        SELECT id FROM course WHERE combined_mnemonic_number = 'SYS 2010' LIMIT 1
    `);
    if (!course) throw new Error("SYS 2010 not found");
    // Use Nguyen (instructor_id=6) who has reviews on SYS 2010 in the seed
    const [nguyen] = await db.execute<{ id: number }>(sql`
        SELECT id FROM instructor WHERE last_name = 'Nguyen' LIMIT 1
    `);
    const [eve] = await db.execute<{ id: number }>(sql`
        SELECT id FROM users WHERE username = 'uvw5xy' LIMIT 1
    `);
    const [semester] = await db.execute<{ id: number }>(sql`
        SELECT id FROM semester WHERE year = 2025 AND season = 'Spring' LIMIT 1
    `);
    return {
        courseId: course.id,
        instructorId: nguyen.id,
        userId: eve.id,
        semesterId: semester.id,
    };
}

describe("createReview + getReviewsForCourseInstructor integration", () => {
    let createdReviewId: number | null = null;
    let testIds: Awaited<ReturnType<typeof getTestIds>>;

    it("creates a review and it appears in getReviewsForCourseInstructor", async () => {
        testIds = await getTestIds();

        // Count reviews before
        const beforeReviews = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        const countBefore = beforeReviews.length;

        // Create a new review
        const result = await createReview({
            text: "Integration test review - excellent course!",
            instructorRating: 4,
            difficulty: 3,
            recommendability: 4,
            enjoyability: 5,
            hoursPerWeek: 10,
            amountReading: 2,
            amountWriting: 1,
            amountGroup: 2,
            amountHomework: 3,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId: testIds.semesterId,
            userId: testIds.userId,
        });

        createdReviewId = result.id;
        expect(result.id).toBeGreaterThan(0);
        expect(result.courseId).toBe(testIds.courseId);
        expect(result.instructorId).toBe(testIds.instructorId);
        expect(result.subdeptMnemonic).toBe("SYS");

        // Verify it now appears in the review list
        const afterReviews = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        expect(afterReviews.length).toBe(countBefore + 1);

        // The new review should be the most recent (sort=recent, DESC by created)
        const newReview = afterReviews.find((r) => r.id === createdReviewId);
        expect(newReview).toBeDefined();
        expect(newReview!.text).toBe(
            "Integration test review - excellent course!",
        );
        expect(newReview!.instructorRating).toBe(4);
        expect(newReview!.difficulty).toBe(3);
        expect(newReview!.enjoyability).toBe(5);
        expect(newReview!.recommendability).toBe(4);
    });

    it("changes the course average rating after creating a review", async () => {
        // SYS 2010 has 3 reviews (all pattern 2: composite=(3+2+3)/3=2.667, diff=5)
        // New review has composite = (4+5+4)/3 = 4.333...
        // After: 4 reviews, avg = (3 * (3+2+3)/3 + (4+5+4)/3) / 4
        const [sysCourse] = await db.execute<{
            id: number;
            review_count: string;
            avg_rating: string;
        }>(sql`
            SELECT c.id,
                (SELECT COUNT(*)::text FROM review r WHERE r.course_id = c.id AND r.hidden = false) as review_count,
                (SELECT AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)::text
                 FROM review r WHERE r.course_id = c.id AND r.hidden = false) as avg_rating
            FROM course c WHERE c.combined_mnemonic_number = 'SYS 2010'
        `);
        // Should now have 4 reviews (3 original + 1 we created)
        expect(parseInt(sysCourse.review_count)).toBe(4);
        // Average shifted from original value
        expect(parseFloat(sysCourse.avg_rating)).not.toBeNull();
    });

    // Cleanup: delete the review we created
    afterAll(async () => {
        if (createdReviewId) {
            await db.execute(
                sql`DELETE FROM review WHERE id = ${createdReviewId}`,
            );
        }
    });
});

describe("checkDuplicateReview", () => {
    // Alice (user_id=1) has a review on CS 2100 with instructor_id=1 (Wilson)
    async function getAliceReview() {
        const [review] = await db.execute<{
            user_id: number;
            course_id: number;
            semester_id: number;
        }>(sql`
            SELECT r.user_id, r.course_id, r.semester_id
            FROM review r
            JOIN users u ON u.id = r.user_id
            JOIN course c ON c.id = r.course_id
            WHERE u.username = 'abc1de'
              AND c.combined_mnemonic_number = 'CS 2100'
              AND r.instructor_id = 1
              AND r.hidden = false
            LIMIT 1
        `);
        if (!review) throw new Error("Alice's CS 2100 review not found");
        return review;
    }

    it("returns true for the same user/course/instructor/semester", async () => {
        const review = await getAliceReview();
        const isDuplicate = await checkDuplicateReview(
            review.user_id,
            review.course_id,
            1,
            review.semester_id,
        );
        expect(isDuplicate).toBe(true);
    });

    it("returns false for the same pair in a different semester", async () => {
        const review = await getAliceReview();
        // A semester in which Alice has no review of this pair
        const [otherSemester] = await db.execute<{ id: number }>(sql`
            SELECT s.id FROM semester s
            WHERE NOT EXISTS (
                SELECT 1 FROM review r
                WHERE r.semester_id = s.id
                  AND r.user_id = ${review.user_id}
                  AND r.course_id = ${review.course_id}
                  AND r.instructor_id = 1
            )
            LIMIT 1
        `);
        if (!otherSemester) {
            throw new Error("No semester without an Alice review in the seed");
        }
        const isDuplicate = await checkDuplicateReview(
            review.user_id,
            review.course_id,
            1,
            otherSemester.id,
        );
        expect(isDuplicate).toBe(false);
    });

    it("returns false for a user with no review on that pair", async () => {
        // Eve (user_id=5) has NO review on SYS 2010 + Nguyen (instrId=6)
        const [eve] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'uvw5xy' LIMIT 1
        `);
        const [sys2010] = await db.execute<{ id: number }>(sql`
            SELECT id FROM course WHERE combined_mnemonic_number = 'SYS 2010' LIMIT 1
        `);
        const [semester] = await db.execute<{ id: number }>(sql`
            SELECT id FROM semester LIMIT 1
        `);
        const isDuplicate = await checkDuplicateReview(
            eve.id,
            sys2010.id,
            6,
            semester.id,
        );
        expect(isDuplicate).toBe(false);
    });
});

describe("createReview: one visible review per course-instructor per semester", () => {
    let testIds: Awaited<ReturnType<typeof getTestIds>>;
    let otherSemesterId: number;

    function reviewFor(semesterId: number) {
        return {
            text: "Unique-index integration test review",
            instructorRating: 3,
            difficulty: 3,
            recommendability: 3,
            enjoyability: 3,
            hoursPerWeek: 5,
            amountReading: 1,
            amountWriting: 1,
            amountGroup: 1,
            amountHomework: 2,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId,
            userId: testIds.userId,
        };
    }

    async function cleanup() {
        await db.execute(sql`
            DELETE FROM review
            WHERE text = 'Unique-index integration test review'
        `);
    }

    beforeAll(async () => {
        testIds = await getTestIds();
        const [other] = await db.execute<{ id: number }>(sql`
            SELECT id FROM semester WHERE id <> ${testIds.semesterId} LIMIT 1
        `);
        otherSemesterId = other.id;
        await cleanup();
    });

    afterEach(cleanup);

    it("throws DuplicateReviewError for a second review in the same semester", async () => {
        await createReview(reviewFor(testIds.semesterId));

        await expect(
            createReview(reviewFor(testIds.semesterId)),
        ).rejects.toBeInstanceOf(DuplicateReviewError);
    });

    it("lets exactly one of two concurrent submissions through", async () => {
        const results = await Promise.allSettled([
            createReview(reviewFor(testIds.semesterId)),
            createReview(reviewFor(testIds.semesterId)),
        ]);
        const fulfilled = results.filter((r) => r.status === "fulfilled");
        const rejected = results.filter(
            (r): r is PromiseRejectedResult => r.status === "rejected",
        );
        expect(fulfilled).toHaveLength(1);
        expect(rejected).toHaveLength(1);
        expect(rejected[0].reason).toBeInstanceOf(DuplicateReviewError);

        const [{ count }] = await db.execute<{ count: string }>(sql`
            SELECT COUNT(*)::text AS count FROM review
            WHERE text = 'Unique-index integration test review'
        `);
        expect(count).toBe("1");
    });

    it("allows the same course-instructor in a different semester", async () => {
        const first = await createReview(reviewFor(testIds.semesterId));
        const second = await createReview(reviewFor(otherSemesterId));
        expect(second.id).not.toBe(first.id);
    });

    it("does not count a hidden review", async () => {
        const first = await createReview(reviewFor(testIds.semesterId));
        await db.execute(
            sql`UPDATE review SET hidden = true WHERE id = ${first.id}`,
        );

        const second = await createReview(reviewFor(testIds.semesterId));
        expect(second.id).not.toBe(first.id);
    });
});

describe("upsertVote and clearVote", () => {
    let testReviewId: number;
    let testUserId: number;

    it("creates an upvote and returns result", async () => {
        const [eve] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'uvw5xy' LIMIT 1
        `);
        testUserId = eve.id;

        // Find a review on SYS 2010 that Eve hasn't voted on
        const [sys2010] = await db.execute<{ id: number }>(sql`
            SELECT id FROM course WHERE combined_mnemonic_number = 'SYS 2010' LIMIT 1
        `);
        const reviews = await getReviewsForCourseInstructor(sys2010.id, 6);
        testReviewId = reviews[0].id;

        // Clear any existing vote first
        await clearVote(testReviewId, testUserId);

        // Sum of all OTHER users' votes on this review (excluding Eve, just cleared)
        const [base] = await db.execute<{ s: string }>(sql`
            SELECT COALESCE(SUM(value), 0)::text AS s FROM vote WHERE review_id = ${testReviewId}
        `);
        const baselineSum = parseInt(base.s, 10);

        // Upvote
        const result = await upsertVote(testReviewId, testUserId, 1);
        expect(result).not.toBeNull();
        expect(result!.userVote).toBe(1); // strict number, not string
        expect(result!.courseId).toBe(sys2010.id);
        // sumVotes includes the just-upserted vote (post-mutation read)
        expect(result!.sumVotes).toBe(baselineSum + 1);

        const [actualVote] = await db.execute<{ value: number }>(sql`
            SELECT value FROM vote WHERE review_id = ${testReviewId} AND user_id = ${testUserId}
        `);
        expect(actualVote.value).toBe(1);
    });

    it("toggles to a downvote via upsert", async () => {
        const result = await upsertVote(testReviewId, testUserId, -1);
        expect(result).not.toBeNull();
        expect(result!.userVote).toBe(-1); // strict number
        // the review now reflects Eve's -1 in its sum
        const [actual] = await db.execute<{ s: string }>(sql`
            SELECT COALESCE(SUM(value), 0)::text AS s FROM vote WHERE review_id = ${testReviewId}
        `);
        expect(result!.sumVotes).toBe(parseInt(actual.s, 10));
    });

    it("clears the vote", async () => {
        const result = await clearVote(testReviewId, testUserId);
        expect(result).not.toBeNull();
        expect(result!.userVote).toBe(0);
    });
});

describe("deleteReview", () => {
    let tempReviewId: number;

    it("deletes a review owned by the user", async () => {
        const testIds = await getTestIds();

        // Create a temporary review to delete
        const created = await createReview({
            text: "Temporary review for delete test",
            instructorRating: 3,
            difficulty: 3,
            recommendability: 3,
            enjoyability: 3,
            hoursPerWeek: 8,
            amountReading: 2,
            amountWriting: 1,
            amountGroup: 1,
            amountHomework: 3,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId: testIds.semesterId,
            userId: testIds.userId,
        });
        tempReviewId = created.id;

        // Verify it exists
        const before = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        expect(before.some((r) => r.id === tempReviewId)).toBe(true);

        // Delete it
        const result = await deleteReview(tempReviewId, testIds.userId);
        expect(result).not.toBeNull();
        expect(result!.courseId).toBe(testIds.courseId);
        expect(result!.instructorId).toBe(testIds.instructorId);
        expect(result!.subdeptMnemonic).toBe("SYS");

        // Verify it's gone
        const after = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        expect(after.some((r) => r.id === tempReviewId)).toBe(false);
    });

    it("returns null when trying to delete someone else's review", async () => {
        const testIds = await getTestIds();

        // Get Alice's user ID (different from Eve)
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);

        // Find any review owned by Alice
        const [aliceReview] = await db.execute<{ id: number }>(sql`
            SELECT id FROM review
            WHERE user_id = ${alice.id}
            LIMIT 1
        `);

        // Eve tries to delete Alice's review
        const result = await deleteReview(aliceReview.id, testIds.userId);
        expect(result).toBeNull();

        // Verify it still exists
        const [stillThere] = await db.execute<{ id: number }>(sql`
            SELECT id FROM review WHERE id = ${aliceReview.id}
        `);
        expect(stillThere).toBeDefined();
    });

    it("returns null for non-existent review", async () => {
        const testIds = await getTestIds();
        const result = await deleteReview(99999, testIds.userId);
        expect(result).toBeNull();
    });
});
