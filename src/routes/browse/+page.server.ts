import type { PageServerLoad } from "./$types";
import {
    getSchoolsWithDepartments,
    advancedSearch,
    type AdvancedSearchFilters,
    type AdvancedSearchCourse,
    type BrowseSchool,
    type PaginatedResult,
} from "$lib/server/db/queries";
import { setPublicCache, browseTag } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { sql } from "drizzle-orm";

// =============================================================================
// Reference data queries for the AdvancedSearchForm dropdowns
// =============================================================================

async function getSemesterChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{ id: number; season: string; year: number }>(
        sql`SELECT id, season, year FROM semester ORDER BY number DESC`,
    );
    return rows.map((r) => [
        String(r.id),
        `${r.season.charAt(0).toUpperCase() + r.season.slice(1).toLowerCase()} ${r.year}`,
    ]);
}

async function getSchoolChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{ id: number; name: string }>(
        sql`SELECT id, name FROM school ORDER BY name ASC`,
    );
    return rows.map((r) => [String(r.id), r.name]);
}

async function getSubjectChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{
        id: number;
        mnemonic: string;
        name: string;
    }>(sql`SELECT id, mnemonic, name FROM subdepartment ORDER BY mnemonic ASC`);
    return rows.map((r) => [String(r.id), `${r.mnemonic} - ${r.name}`]);
}

async function getDisciplineChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{ id: number; name: string }>(
        sql`SELECT id, name FROM discipline ORDER BY name ASC`,
    );
    return rows.map((r) => [String(r.id), r.name]);
}

// Static choices (no DB query needed)
const SORT_CHOICES: Array<[string, string]> = [
    ["number", "Course number"],
    ["rating", "Rating"],
    ["difficulty", "Difficulty"],
    ["gpa", "GPA"],
];

const DAYS_CHOICES: Array<[string, string]> = [
    ["monday", "Monday"],
    ["tuesday", "Tuesday"],
    ["wednesday", "Wednesday"],
    ["thursday", "Thursday"],
    ["friday", "Friday"],
];

// =============================================================================
// Detect if any advanced-search query params are present
// =============================================================================

const ADVANCED_SEARCH_PARAMS = [
    "semester",
    "school",
    "subject",
    "sort",
    "discipline",
    "days",
] as const;

function hasSearchParams(url: URL): boolean {
    return ADVANCED_SEARCH_PARAMS.some((p) => url.searchParams.has(p));
}

// =============================================================================
// Load function — ANONYMOUS (donut-hole: no cookies/session)
// =============================================================================

export const load: PageServerLoad = async ({ url, setHeaders }) => {
    const isSearching = hasSearchParams(url);

    // Always load the schools grid + form choices in parallel
    const [
        schools,
        semesterChoices,
        schoolChoices,
        subjectChoices,
        disciplineChoices,
    ] = await Promise.all([
        getSchoolsWithDepartments(),
        getSemesterChoices(),
        getSchoolChoices(),
        getSubjectChoices(),
        getDisciplineChoices(),
    ]);

    // Parse current filter values from URL
    const values = {
        semester: url.searchParams.get("semester") ?? undefined,
        school: url.searchParams.get("school") ?? undefined,
        subject: url.searchParams.get("subject") ?? undefined,
        sort: url.searchParams.get("sort") ?? undefined,
        discipline: url.searchParams.get("discipline") ?? undefined,
        days: url.searchParams.get("days") ?? undefined,
    };

    // If advanced-search params present, run the search
    let searchResults: PaginatedResult<AdvancedSearchCourse> | null = null;

    if (isSearching) {
        const page = Math.max(
            1,
            parseInt(url.searchParams.get("page") ?? "1", 10) || 1,
        );

        const filters: AdvancedSearchFilters = {};

        if (values.semester) {
            const parsed = parseInt(values.semester, 10);
            if (!isNaN(parsed)) filters.semesterId = parsed;
        }
        if (values.school) {
            const parsed = parseInt(values.school, 10);
            if (!isNaN(parsed)) filters.schoolId = parsed;
        }
        if (values.subject) {
            const parsed = parseInt(values.subject, 10);
            if (!isNaN(parsed)) filters.subdepartmentId = parsed;
        }
        if (values.discipline) {
            const parsed = parseInt(values.discipline, 10);
            if (!isNaN(parsed)) filters.disciplineId = parsed;
        }
        if (values.days) {
            filters.days = values.days.split(",").filter(Boolean);
        }
        if (values.sort) {
            const validSorts = [
                "number",
                "rating",
                "difficulty",
                "gpa",
            ] as const;
            if (
                validSorts.includes(values.sort as (typeof validSorts)[number])
            ) {
                filters.sort = values.sort as AdvancedSearchFilters["sort"];
            }
        }

        searchResults = await advancedSearch(filters, { page });
    }

    // Set public cache headers (anonymous page)
    setPublicCache(setHeaders, [browseTag()]);

    return {
        schools,
        searchResults,
        isSearching,
        formChoices: {
            semesterChoices,
            schoolChoices,
            subjectChoices,
            sortChoices: SORT_CHOICES,
            disciplineChoices,
            daysChoices: DAYS_CHOICES,
        },
        values,
    };
};
