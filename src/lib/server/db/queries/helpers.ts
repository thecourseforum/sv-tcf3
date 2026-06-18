/**
 * Shared SQL fragments and helpers for query modules.
 */
import { sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { reviews } from "../schema";

// =============================================================================
// Rating Formula (single source of truth)
// =============================================================================

/**
 * Composite rating = AVG( (instructor_rating + enjoyability + recommendability) / 3 )
 * across non-hidden reviews.
 *
 * This matches the Django Course.average_rating() and Instructor.average_rating():
 *   (avg(recommendability) + avg(instructor_rating) + avg(enjoyability)) / 3
 *
 * In SQL per-row form: AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)
 * Both yield the same result algebraically.
 *
 * Scale: 1-5 (each dimension is 1-5, so the composite is also 1-5).
 */
export const RATING_FORMULA = sql<string>`(
    ${reviews.instructorRating} + ${reviews.enjoyability} + ${reviews.recommendability}
) / 3.0`;

/**
 * Raw SQL version for use in subqueries where table aliases are needed.
 * Caller provides the table alias prefix (e.g., "r" for FROM review r).
 */
export function ratingFormulaSql(alias: string = "review"): SQL {
    return sql.raw(
        `(${alias}.instructor_rating + ${alias}.enjoyability + ${alias}.recommendability) / 3.0`,
    );
}

// =============================================================================
// GPA Formula
// =============================================================================

/**
 * GPA = AVG(average) from course_grade or course_instructor_grade rows.
 * The `average` column is pre-computed per grade record (already on a 0-4 scale).
 * Scale: 0-4.
 */

// =============================================================================
// Difficulty Formula
// =============================================================================

/**
 * Difficulty = AVG(difficulty) from non-hidden reviews.
 * Scale: 1-5.
 */

// =============================================================================
// Semester Label Formatting
// =============================================================================

/**
 * Formats a semester into a human-readable label like "Fall 2024".
 */
export function formatSemesterLabel(semester: {
    season: string;
    year: number;
}): string {
    const season =
        semester.season.charAt(0).toUpperCase() +
        semester.season.slice(1).toLowerCase();
    return `${season} ${semester.year}`;
}

/**
 * SQL expression for semester label: season || ' ' || year
 */
export function semesterLabelSql(alias: string = "semester"): SQL {
    return sql.raw(`INITCAP(${alias}.season) || ' ' || ${alias}.year::text`);
}

// =============================================================================
// Mnemonic-Number Formatting
// =============================================================================

/**
 * Formats a course as "CS 2100" from mnemonic + number.
 */
export function formatMnemonicNumber(mnemonic: string, number: number): string {
    return `${mnemonic} ${number}`;
}

// =============================================================================
// Pagination Helper
// =============================================================================

export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export function paginate<T>(
    items: T[],
    total: number,
    page: number,
    pageSize: number,
): PaginatedResult<T> {
    return {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
}

// =============================================================================
// Sort Options (matching Django's Review.sort)
// =============================================================================

export type ReviewSortMethod = "recent" | "helpful" | "highest" | "lowest";
