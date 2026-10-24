import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { advancedSearch, type AdvancedSearchFilters } from "./browse";
import { client } from "../test-client";
import { load } from "../../../../routes/browse/+page.server";

let subjectId: number;
let instructorId: number;
let hiddenInstructorId: number;
let semesterId: number;
let historicalSemesterId: number;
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
        historicalSemesterId = semesters[1].id;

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
                    '', '', ${fixture.limit}, ${fixture.taken},
                    ${index === 4 ? 0 : index === 0 ? 1 : 3},
                    ${index === 0 ? 4 : index === 4 ? 0 : 3}
                )
                RETURNING id
            `;
            // Course 1's first section fits 09:00–12:00, but its second
            // section has a later meeting. Course 3 has no meeting records.
            if (index !== 4) {
                const meetings =
                    index === 1 || index === 9
                        ? [
                              ["09:00", "10:00"],
                              ["14:00", "15:00"],
                          ]
                        : [["09:00", "12:00"]];
                for (const [start, end] of meetings) {
                    await tx`
                        INSERT INTO section_time (
                            monday, tuesday, wednesday, thursday, friday,
                            start_time, end_time, section_id
                        ) VALUES (true, false, false, false, false,
                            ${start}, ${end}, ${section.id})
                    `;
                }
            }
            if (fixture.teacher != null) {
                await tx`
                    INSERT INTO section_instructor (section_id, instructor_id)
                    VALUES (${section.id}, ${fixture.teacher})
                `;
            }
        }
        // Multiple records distinguish AVG filtering from matching any grade row.
        for (const [courseIndex, averages] of [
            [0, [3, 4]],
            [1, [2]],
            [2, [0]],
        ] as const) {
            for (const average of averages) {
                await tx`
                    INSERT INTO course_grade (
                        average, a_plus, a, a_minus, b_plus, b, b_minus,
                        c_plus, c, c_minus, total_enrolled, course_id, dfw
                    ) VALUES (${average}, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
                        ${courseIds[courseIndex]}, 0)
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
                    DELETE FROM section_time WHERE section_id IN (
                        SELECT s.id FROM section s
                        JOIN course c ON c.id = s.course_id
                        WHERE c.subdepartment_id = ${subjectId}
                    )
                `;
                await tx`
                    DELETE FROM course_grade WHERE course_id IN (
                        SELECT id FROM course WHERE subdepartment_id = ${subjectId}
                    )
                `;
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

describe("semester overrides and additional browse filters", () => {
    it("includes historical sections even when the course was taught more recently", async () => {
        const result = await search({ semesterId: historicalSemesterId });
        expect(result.items.map((c) => c.id)).toEqual([courseIds[3]]);
        expect(result.total).toBe(1);
    });

    it("uses the explicitly selected semester for instructor and availability", async () => {
        const filters = { instructor: "Browse Tester", openSections: true };
        const historical = await search({
            ...filters,
            semesterId: historicalSemesterId,
        });
        expect(historical.items.map((c) => c.id)).toEqual([courseIds[3]]);
        const current = await search({ ...filters, semesterId });
        expect(current.items.map((c) => c.id)).toEqual([courseIds[0]]);
    });

    it.each([
        [{ unitsMin: 4 }, [0]],
        [{ unitsMin: 4.1 }, []],
        [{ unitsMax: 1 }, [0, 2]],
        [{ unitsMax: 0 }, [2]],
        [{ unitsMin: 0 }, [0, 1, 2, 3, 4, 5]],
        [{ unitsMin: 3.5, unitsMax: 4 }, [0]],
    ] as const)(
        "matches inclusive credit-range overlap for %j",
        async (filters, indices) => {
            const result = await search(filters);
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((i) => courseIds[i]),
            );
            expect(result.total).toBe(indices.length);
        },
    );

    it.each([
        [{ startTime: "09:00" }, [0, 1, 3, 4, 5]],
        [{ startTime: "09:01" }, []],
        [{ endTime: "12:00" }, [0, 1, 3, 4]],
        [{ endTime: "11:59" }, []],
        [
            {
                startTime: "09:00",
                endTime: "12:00",
                unitsMin: 3,
                unitsMax: 3.5,
            },
            [0, 1, 3, 4],
        ],
    ] as const)(
        "requires all meetings of a qualifying section to fit %j",
        async (filters, indices) => {
            const result = await search(filters);
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((i) => courseIds[i]),
            );
            expect(result.total).toBe(indices.length);
        },
    );

    it.each([
        [0, [0, 1, 2]],
        [2, [0, 1]],
        [3.5, [0]],
        [3.51, []],
        [4, []],
    ] as const)(
        "filters by displayed average GPA >= %s",
        async (minGpa, indices) => {
            const result = await search({ minGpa });
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((i) => courseIds[i]),
            );
            expect(result.total).toBe(indices.length);
            for (const course of result.items)
                expect(course.averageGpa).toBeGreaterThanOrEqual(minGpa);
        },
    );

    it("combines all filters on one section and retains pagination and sorting", async () => {
        const filters: AdvancedSearchFilters = {
            semesterId,
            instructor: "Browse Tester",
            openSections: true,
            unitsMin: 1,
            unitsMax: 4,
            startTime: "09:00",
            endTime: "12:00",
            minGpa: 2,
            sort: "number",
            sortOrder: "desc",
        };
        const result = await search(filters);
        expect(result.items.map((c) => c.id)).toEqual([courseIds[0]]);
        const broader = {
            unitsMin: 0,
            unitsMax: 4,
            minGpa: 0,
            sort: "number",
            sortOrder: "desc",
        } as const;
        const first = await search(broader, 1, 1);
        const second = await search(broader, 2, 1);
        expect(first.items.map((c) => c.id)).toEqual([courseIds[2]]);
        expect(second.items.map((c) => c.id)).toEqual([courseIds[1]]);
        expect(first.total).toBe(3);
        expect(second.totalPages).toBe(3);
    });
});

async function browseUrl(query: string) {
    const result = await load({
        url: new URL(`http://localhost/browse?subject=${subjectId}&${query}`),
        setHeaders: () => {},
    } as unknown as Parameters<typeof load>[0]);
    if (!result) throw new Error("Expected browse loader data");
    return result;
}

describe("browse URL validation and forwarding", () => {
    it.each([
        ["units_min=4", [0]],
        ["units_max=0", [2]],
        ["units_min=3.5&units_max=4", [0]],
        ["start_time=09:00", [0, 1, 3, 4, 5]],
        ["end_time=11:59", []],
        ["min_gpa=3.5", [0]],
        ["min_gpa=0", [0, 1, 2]],
        [
            "units_min=&units_max=%20&start_time=&end_time=&min_gpa=",
            [0, 1, 2, 3, 4, 5],
        ],
    ] as const)("passes %s to the query", async (query, indices) => {
        const data = await browseUrl(query);
        expect(
            data.searchResults.items.map((c: { id: number }) => c.id),
        ).toEqual(indices.map((i) => courseIds[i]));
        expect(data.searchResults.total).toBe(indices.length);
    });

    it.each([
        "units_min=3&units_max=3",
        "units_min=4&units_max=3",
        "start_time=12:00&end_time=12:00",
        "start_time=13:00&end_time=12:00",
        "units_min=-1",
        "units_max=Infinity",
        "units_min=NaN",
        "units_max=3abc",
        "units_min=0x10",
        "min_gpa=-1",
        "min_gpa=4.1",
        "min_gpa=NaN",
        "start_time=24:00",
        "end_time=12:60",
        "start_time=9:00",
        "end_time=12:00:00",
        "start_time=%27%20OR%20true--",
    ])("rejects invalid URL parameters: %s", async (query) => {
        await expect(browseUrl(query)).rejects.toMatchObject({ status: 400 });
    });

    it("retains filters and sorting in pagination links", async () => {
        const data = await browseUrl(
            "units_min=1&units_max=4&start_time=09:00&end_time=12:00&min_gpa=2&sort=gpa&page=2",
        );
        const url = new URL(data.paginationBaseHref, "http://localhost");
        expect(url.searchParams.get("units_min")).toBe("1");
        expect(url.searchParams.get("units_max")).toBe("4");
        expect(url.searchParams.get("start_time")).toBe("09:00");
        expect(url.searchParams.get("end_time")).toBe("12:00");
        expect(url.searchParams.get("min_gpa")).toBe("2");
        expect(url.searchParams.get("sort")).toBe("gpa");
        expect(url.searchParams.has("page")).toBe(false);
    });
});
