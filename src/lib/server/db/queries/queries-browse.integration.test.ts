import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { advancedSearch, type AdvancedSearchFilters } from "./browse";
import { client } from "../test-client";

let subjectId: number;
let instructorId: number;
let hiddenInstructorId: number;
let semesterId: number;
const courseIds: number[] = [];

beforeAll(async () => {
    // Commit fixtures atomically so the application's separate connection sees them.
    await client.begin(async (tx) => {
        const [department] = await tx`
            SELECT id FROM department ORDER BY id LIMIT 1
        `;
        const semesters = await tx`
            SELECT id FROM semester ORDER BY number DESC LIMIT 2
        `;
        semesterId = semesters[0].id;
        const historicalSemesterId = semesters[1].id;

        const [subject] = await tx`
            INSERT INTO subdepartment (name, description, mnemonic, department_id)
            VALUES ('Browse filter fixtures', '', 'BFTST', ${department.id})
            RETURNING id
        `;
        subjectId = subject.id;

        for (const hidden of [false, true]) {
            const [instructor] = await tx`
                INSERT INTO instructor (first_name, last_name, full_name, email, hidden)
                VALUES ('Browse', 'Tester', 'Browse Tester', '', ${hidden})
                RETURNING id
            `;
            if (hidden) hiddenInstructorId = instructor.id;
            else instructorId = instructor.id;
        }

        const descriptions = [
            "Topics include O'Brien's 100% practical_work!",
            "A separate description.",
            "Topics include practical examples.",
            "Historical availability only.",
            "Unknown enrollment.",
            "Hidden instructor only.",
        ];

        for (const [index, description] of descriptions.entries()) {
            const [course] = await tx`
                INSERT INTO course (
                    title, description, number, semester_last_taught_id,
                    subdepartment_id, combined_mnemonic_number
                )
                VALUES (
                    ${`Browse fixture ${index + 1}`}, ${description}, ${9101 + index},
                    ${semesterId}, ${subjectId}, ${`BFTST ${9101 + index}`}
                )
                RETURNING id
            `;
            courseIds.push(course.id);
        }

        // Two matching sections must still yield one course. Course 2 has a
        // full section taught by Tester and a separate open, unassigned section.
        const sectionFixtures = [
            { course: 0, taken: 5, limit: 10, teacher: instructorId },
            { course: 0, taken: 6, limit: 10, teacher: instructorId },
            { course: 1, taken: 10, limit: 10, teacher: instructorId },
            { course: 1, taken: 5, limit: 10, teacher: null },
            { course: 2, taken: 5, limit: 10, teacher: null },
            { course: 3, taken: 10, limit: 10, teacher: null },
            {
                course: 3,
                taken: 5,
                limit: 10,
                teacher: instructorId,
                historical: true,
            },
            { course: 4, taken: null, limit: 10, teacher: null },
            { course: 4, taken: 0, limit: null, teacher: null },
            { course: 5, taken: 10, limit: 10, teacher: hiddenInstructorId },
        ];

        for (const [index, fixture] of sectionFixtures.entries()) {
            const [section] = await tx`
                INSERT INTO section (
                    sis_section_number, topic, units, section_type,
                    course_id, semester_id, section_times, cost,
                    enrollment_limit, enrollment_taken, units_min, units_max
                )
                VALUES (
                    ${990001 + index}, '', '3', 'Lecture',
                    ${courseIds[fixture.course]},
                    ${fixture.historical ? historicalSemesterId : semesterId},
                    '', '', ${fixture.limit}, ${fixture.taken}, 3, 3
                )
                RETURNING id
            `;
            if (fixture.teacher != null) {
                await tx`
                    INSERT INTO section_instructor (section_id, instructor_id)
                    VALUES (${section.id}, ${fixture.teacher})
                `;
            }
        }
    });
});

afterAll(async () => {
    try {
        await client.begin(async (tx) => {
            if (subjectId) {
                await tx`
                    DELETE FROM section_instructor WHERE section_id IN (
                        SELECT s.id FROM section s
                        JOIN course c ON c.id = s.course_id
                        WHERE c.subdepartment_id = ${subjectId}
                    )
                `;
                await tx`
                    DELETE FROM section WHERE course_id IN (
                        SELECT id FROM course WHERE subdepartment_id = ${subjectId}
                    )
                `;
                await tx`DELETE FROM course WHERE subdepartment_id = ${subjectId}`;
                await tx`DELETE FROM subdepartment WHERE id = ${subjectId}`;
            }
            if (instructorId)
                await tx`DELETE FROM instructor WHERE id = ${instructorId}`;
            if (hiddenInstructorId)
                await tx`DELETE FROM instructor WHERE id = ${hiddenInstructorId}`;
        });
    } finally {
        await client.end();
    }
});

function search(filters: AdvancedSearchFilters = {}, page = 1, pageSize = 25) {
    return advancedSearch(
        { subdepartmentId: subjectId, ...filters },
        { page, pageSize },
    );
}

describe("advancedSearch browse filters", () => {
    it("searches descriptions case-insensitively and trims whitespace", async () => {
        const result = await search({ description: "  TOPICS INCLUDE  " });
        expect(result.items.map((course) => course.id)).toEqual([
            courseIds[0],
            courseIds[2],
        ]);
        expect(result.total).toBe(2);
    });

    it.each(["O'Brien's", "100%", "practical_work", "work!"])(
        "treats description search %s as literal text",
        async (description) => {
            const result = await search({ description });
            expect(result.items.map((course) => course.id)).toEqual([
                courseIds[0],
            ]);
            expect(result.total).toBe(1);
        },
    );

    it.each(["description", "instructor"] as const)(
        "does not interpret SQL or wildcards in %s as query syntax",
        async (field) => {
            for (const text of ["' OR true --", "%", "_"]) {
                const result = await search({ [field]: text });
                // Only the literal percent/underscore in course 1 can match.
                const expected =
                    field === "description" && text !== "' OR true --"
                        ? [courseIds[0]]
                        : [];
                expect(result.items.map((course) => course.id)).toEqual(
                    expected,
                );
                expect(result.total).toBe(expected.length);
            }
        },
    );

    it("finds visible instructors without duplicating courses or matching historical assignments", async () => {
        const result = await search({ instructor: "  bRoWsE tEsT  " });
        expect(result.items.map((course) => course.id)).toEqual([
            courseIds[0],
            courseIds[1],
        ]);
        expect(result.total).toBe(2);
    });

    it("requires available seats in the course's last-taught semester", async () => {
        const result = await search({ openSections: true });
        expect(result.items.map((course) => course.id)).toEqual(
            courseIds.slice(0, 3),
        );
        expect(result.total).toBe(3);
    });

    it("requires the matching instructor to teach the open section in the selected term", async () => {
        const result = await search({
            description: "Topics",
            instructor: "Browse Tester",
            openSections: true,
            semesterId,
        });
        expect(result.items.map((course) => course.id)).toEqual([courseIds[0]]);
        expect(result.total).toBe(1);
    });

    it("ignores blank text and a disabled open-section filter", async () => {
        const result = await search({
            description: "  ",
            instructor: " ",
            openSections: false,
        });
        expect(result.items.map((course) => course.id)).toEqual(courseIds);
        expect(result.total).toBe(6);
    });

    it("preserves filtered counts, pagination, and descending sorting", async () => {
        const filters: AdvancedSearchFilters = {
            description: "Topics",
            openSections: true,
            sort: "number",
            sortOrder: "desc",
        };
        const first = await search(filters, 1, 1);
        const second = await search(filters, 2, 1);
        expect(first.items.map((course) => course.id)).toEqual([courseIds[2]]);
        expect(second.items.map((course) => course.id)).toEqual([courseIds[0]]);
        expect(first.total).toBe(2);
        expect(second.total).toBe(2);
        expect(first.totalPages).toBe(2);
        expect(second.page).toBe(2);
    });
});
