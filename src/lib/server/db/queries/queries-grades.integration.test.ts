/**
 * Integration tests for grade queries against the seeded test database.
 *
 * Grade patterns from seed:
 *   Pattern 0: aPlus=15, a=40, aMinus=25, bPlus=20, b=15, bMinus=10, cPlus=5, c=5, cMinus=3, dfw=2, avg=3.45, total=140
 *   Pattern 1: aPlus=5, a=20, aMinus=30, bPlus=25, b=20, bMinus=15, cPlus=10, c=8, cMinus=5, dfw=7, avg=3.05, total=145
 *   Pattern 2: aPlus=25, a=50, aMinus=20, bPlus=10, b=8, bMinus=5, cPlus=2, c=2, cMinus=1, dfw=1, avg=3.72, total=124
 *
 * CS 2100 (courseIdx=0): course_grade uses pattern 0%5=0
 * CS 2100 + Wilson (courseIdx=0, instrIdx=0): course_instructor_grade uses pattern (0+0)%5=0
 * CS 2150 (courseIdx=1): course_grade uses pattern 1%5=1
 * CS 2150 + Garcia (courseIdx=1, instrIdx=1): course_instructor_grade uses pattern (1+1)%5=2
 */
import { describe, it, expect, afterAll } from "vitest";
import { getCourseGrades, getCourseInstructorGrades } from "./grades";
import { getCourseByMnemonicNumber } from "./courses";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";

afterAll(async () => {
    await client.end();
});

describe("getCourseGrades", () => {
    it("returns correct grade buckets for CS 2100 (pattern 0)", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2100);
        expect(course).not.toBeNull();

        const grades = await getCourseGrades(course!.id);
        expect(grades).not.toBeNull();

        // Pattern 0 values
        expect(grades!.aPlus).toBe(15);
        expect(grades!.a).toBe(40);
        expect(grades!.aMinus).toBe(25);
        expect(grades!.bPlus).toBe(20);
        expect(grades!.b).toBe(15);
        expect(grades!.bMinus).toBe(10);
        expect(grades!.cPlus).toBe(5);
        expect(grades!.c).toBe(5);
        expect(grades!.cMinus).toBe(3);
        expect(grades!.dfw).toBe(2);
        expect(grades!.totalEnrolled).toBe(140);
        expect(grades!.averageGpa).toBeCloseTo(3.45, 4);
    });

    it("returns correct grade buckets for CS 2150 (pattern 1)", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2150);
        expect(course).not.toBeNull();

        const grades = await getCourseGrades(course!.id);
        expect(grades).not.toBeNull();

        // Pattern 1 values
        expect(grades!.aPlus).toBe(5);
        expect(grades!.a).toBe(20);
        expect(grades!.aMinus).toBe(30);
        expect(grades!.bPlus).toBe(25);
        expect(grades!.b).toBe(20);
        expect(grades!.bMinus).toBe(15);
        expect(grades!.cPlus).toBe(10);
        expect(grades!.c).toBe(8);
        expect(grades!.cMinus).toBe(5);
        expect(grades!.dfw).toBe(7);
        expect(grades!.totalEnrolled).toBe(145);
        expect(grades!.averageGpa).toBeCloseTo(3.05, 4);
    });

    it("returns null for a course with no grade data", async () => {
        const grades = await getCourseGrades(99999);
        expect(grades).toBeNull();
    });
});

describe("getCourseInstructorGrades", () => {
    it("returns correct grade buckets for CS 2100 + Wilson (pattern 0)", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2100);
        expect(course).not.toBeNull();

        const [wilson] = await db.execute<{ id: number }>(sql`
            SELECT id FROM instructor WHERE last_name = 'Wilson' AND first_name = 'James' LIMIT 1
        `);

        const grades = await getCourseInstructorGrades(course!.id, wilson.id);
        expect(grades).not.toBeNull();

        // Pattern (0+0)%5 = 0
        expect(grades!.aPlus).toBe(15);
        expect(grades!.a).toBe(40);
        expect(grades!.aMinus).toBe(25);
        expect(grades!.bPlus).toBe(20);
        expect(grades!.b).toBe(15);
        expect(grades!.bMinus).toBe(10);
        expect(grades!.cPlus).toBe(5);
        expect(grades!.c).toBe(5);
        expect(grades!.cMinus).toBe(3);
        expect(grades!.dfw).toBe(2);
        expect(grades!.totalEnrolled).toBe(140);
        expect(grades!.averageGpa).toBeCloseTo(3.45, 4);
    });

    it("returns correct grade buckets for CS 2150 + Garcia (instructor_id=2)", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2150);
        expect(course).not.toBeNull();

        const [garcia] = await db.execute<{ id: number }>(sql`
            SELECT id FROM instructor WHERE last_name = 'Garcia' AND first_name = 'Maria' LIMIT 1
        `);

        const grades = await getCourseInstructorGrades(course!.id, garcia.id);
        expect(grades).not.toBeNull();

        // CI grade for course_id=2, instructor_id=2: avg=3.72, pattern 2
        expect(grades!.aPlus).toBe(25);
        expect(grades!.a).toBe(50);
        expect(grades!.aMinus).toBe(20);
        expect(grades!.bPlus).toBe(10);
        expect(grades!.b).toBe(8);
        expect(grades!.bMinus).toBe(5);
        expect(grades!.cPlus).toBe(2);
        expect(grades!.c).toBe(2);
        expect(grades!.cMinus).toBe(1);
        expect(grades!.dfw).toBe(1);
        expect(grades!.totalEnrolled).toBe(124);
        expect(grades!.averageGpa).toBeCloseTo(3.72, 4);
    });

    it("returns null for a non-existent course-instructor pair", async () => {
        const grades = await getCourseInstructorGrades(99999, 99999);
        expect(grades).toBeNull();
    });

    it("returns correct data for MATH 1310 + Thompson (instructor_id=4)", async () => {
        const course = await getCourseByMnemonicNumber("MATH", 1310);
        expect(course).not.toBeNull();

        const [thompson] = await db.execute<{ id: number }>(sql`
            SELECT id FROM instructor WHERE last_name = 'Thompson' AND first_name = 'Sarah' LIMIT 1
        `);

        const grades = await getCourseInstructorGrades(course!.id, thompson.id);
        expect(grades).not.toBeNull();

        // From DB: course_id=9, instructor_id=4 (Thompson) -> avg=3.05, pattern 1
        expect(grades!.aPlus).toBe(5);
        expect(grades!.a).toBe(20);
        expect(grades!.aMinus).toBe(30);
        expect(grades!.totalEnrolled).toBe(145);
        expect(grades!.averageGpa).toBeCloseTo(3.05, 4);
    });
});
