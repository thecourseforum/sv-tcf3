/**
 * Grade queries — data access for GradeDistributionChart.
 */
import { db } from "../index";
import { courseGrades, courseInstructorGrades } from "../schema";
import { eq, and, sql } from "drizzle-orm";

// =============================================================================
// Grade bucket shape (matches GradeDistributionChart props)
// =============================================================================

export interface GradeBuckets {
    aPlus: number;
    a: number;
    aMinus: number;
    bPlus: number;
    b: number;
    bMinus: number;
    cPlus: number;
    c: number;
    cMinus: number;
    dfw: number;
    totalEnrolled: number;
    averageGpa: number | null;
}

// =============================================================================
// getCourseInstructorGrades
// =============================================================================

/**
 * Get aggregated grade distribution for a specific course-instructor pair.
 * Sums across all grade records for that pair (there may be multiple semester entries).
 * Returns null if no grade data exists.
 */
export async function getCourseInstructorGrades(
    courseId: number,
    instructorId: number,
): Promise<GradeBuckets | null> {
    const [row] = await db
        .select({
            aPlus: sql<string>`SUM(${courseInstructorGrades.aPlus})`,
            a: sql<string>`SUM(${courseInstructorGrades.a})`,
            aMinus: sql<string>`SUM(${courseInstructorGrades.aMinus})`,
            bPlus: sql<string>`SUM(${courseInstructorGrades.bPlus})`,
            b: sql<string>`SUM(${courseInstructorGrades.b})`,
            bMinus: sql<string>`SUM(${courseInstructorGrades.bMinus})`,
            cPlus: sql<string>`SUM(${courseInstructorGrades.cPlus})`,
            c: sql<string>`SUM(${courseInstructorGrades.c})`,
            cMinus: sql<string>`SUM(${courseInstructorGrades.cMinus})`,
            dfw: sql<string>`SUM(${courseInstructorGrades.dfw})`,
            totalEnrolled: sql<string>`SUM(${courseInstructorGrades.totalEnrolled})`,
            averageGpa: sql<
                string | null
            >`AVG(${courseInstructorGrades.average})`,
        })
        .from(courseInstructorGrades)
        .where(
            and(
                eq(courseInstructorGrades.courseId, courseId),
                eq(courseInstructorGrades.instructorId, instructorId),
            ),
        );

    if (!row || row.totalEnrolled === null) return null;

    const totalEnrolled = parseInt(row.totalEnrolled, 10);
    if (totalEnrolled === 0) return null;

    return {
        aPlus: parseInt(row.aPlus, 10),
        a: parseInt(row.a, 10),
        aMinus: parseInt(row.aMinus, 10),
        bPlus: parseInt(row.bPlus, 10),
        b: parseInt(row.b, 10),
        bMinus: parseInt(row.bMinus, 10),
        cPlus: parseInt(row.cPlus, 10),
        c: parseInt(row.c, 10),
        cMinus: parseInt(row.cMinus, 10),
        dfw: parseInt(row.dfw, 10),
        totalEnrolled,
        averageGpa: row.averageGpa ? parseFloat(row.averageGpa) : null,
    };
}

// =============================================================================
// getCourseGrades
// =============================================================================

/**
 * Get aggregated grade distribution for a course (all instructors combined).
 * Returns null if no grade data exists.
 */
export async function getCourseGrades(
    courseId: number,
): Promise<GradeBuckets | null> {
    const [row] = await db
        .select({
            aPlus: sql<string>`SUM(${courseGrades.aPlus})`,
            a: sql<string>`SUM(${courseGrades.a})`,
            aMinus: sql<string>`SUM(${courseGrades.aMinus})`,
            bPlus: sql<string>`SUM(${courseGrades.bPlus})`,
            b: sql<string>`SUM(${courseGrades.b})`,
            bMinus: sql<string>`SUM(${courseGrades.bMinus})`,
            cPlus: sql<string>`SUM(${courseGrades.cPlus})`,
            c: sql<string>`SUM(${courseGrades.c})`,
            cMinus: sql<string>`SUM(${courseGrades.cMinus})`,
            dfw: sql<string>`SUM(${courseGrades.dfw})`,
            totalEnrolled: sql<string>`SUM(${courseGrades.totalEnrolled})`,
            averageGpa: sql<string | null>`AVG(${courseGrades.average})`,
        })
        .from(courseGrades)
        .where(eq(courseGrades.courseId, courseId));

    if (!row || row.totalEnrolled === null) return null;

    const totalEnrolled = parseInt(row.totalEnrolled, 10);
    if (totalEnrolled === 0) return null;

    return {
        aPlus: parseInt(row.aPlus, 10),
        a: parseInt(row.a, 10),
        aMinus: parseInt(row.aMinus, 10),
        bPlus: parseInt(row.bPlus, 10),
        b: parseInt(row.b, 10),
        bMinus: parseInt(row.bMinus, 10),
        cPlus: parseInt(row.cPlus, 10),
        c: parseInt(row.c, 10),
        cMinus: parseInt(row.cMinus, 10),
        dfw: parseInt(row.dfw, 10),
        totalEnrolled,
        averageGpa: row.averageGpa ? parseFloat(row.averageGpa) : null,
    };
}
