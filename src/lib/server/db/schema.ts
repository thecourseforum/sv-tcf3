import {
    pgTable,
    serial,
    integer,
    index,
    check,
    bigserial,
    varchar,
    smallint,
    timestamp,
    jsonb,
    unique,
    text,
    boolean,
    doublePrecision,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const socialAuthPartials = pgTable(
    "social_auth_partial",
    {
        id: bigserial({ mode: "bigint" }).primaryKey(),
        token: varchar({ length: 32 }).notNull(),
        nextStep: smallint("next_step").notNull(),
        backend: varchar({ length: 32 }).notNull(),
        timestamp: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        data: jsonb().notNull(),
    },
    (table) => [
        index("social_auth_partial_timestamp_idx").on(
            table.timestamp.nullsLast(),
        ),
        index("social_auth_partial_token_idx").on(table.token.nullsLast()),
        index("social_auth_partial_token_like_idx").on(
            table.token.asc().nullsLast().op("varchar_pattern_ops"),
        ),
        check("social_auth_partial_next_step_check", sql`next_step >= 0`),
    ],
);

export const socialAuthUsersocialauth = pgTable(
    "social_auth_usersocialauth",
    {
        id: bigserial({ mode: "bigint" }).primaryKey(),
        provider: varchar({ length: 32 }).notNull(),
        uid: varchar({ length: 255 }).notNull(),
        userId: integer()
            .notNull()
            .references(() => users.id),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        modified: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        extraData: jsonb("extra_data").notNull(),
    },
    (table) => [unique().on(table.provider, table.uid)],
);

export const socialAuthAssociations = pgTable(
    "social_auth_association",
    {
        id: bigserial({ mode: "bigint" }).primaryKey(),
        serverUrl: varchar({ length: 255 }).notNull(),
        handle: varchar({ length: 255 }).notNull(),
        secret: varchar({ length: 255 }).notNull(),
        issued: integer().notNull(),
        lifetime: integer().notNull(),
        assocType: varchar({ length: 64 }).notNull(),
    },
    (table) => [unique().on(table.serverUrl, table.handle)],
);

export const socialAuthCodes = pgTable(
    "social_auth_code",
    {
        id: bigserial({ mode: "bigint" }).primaryKey(),
        email: varchar({ length: 254 }).notNull(),
        code: varchar({ length: 32 }).notNull(),
        verified: boolean().notNull(),
        timestamp: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    },
    (table) => [
        index("social_auth_code_code_idx").on(table.code.nullsLast()),
        index("social_auth_code_code_like_idx").on(
            table.code.nullsLast().op("varchar_pattern_ops"),
        ),
        index("social_auth_code_timestamp_idx").on(table.timestamp.nullsLast()),
        unique().on(table.email, table.code),
    ],
);

export const socialAuthNonces = pgTable(
    "social_auth_nonce",
    {
        id: bigserial({ mode: "bigint" }).primaryKey(),
        serverUrl: varchar({ length: 255 }).notNull(),
        timestamp: integer().notNull(),
        salt: varchar({ length: 65 }).notNull(),
    },
    (table) => [unique().on(table.serverUrl, table.timestamp, table.salt)],
);

export const answers = pgTable(
    "answer",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        text: text().notNull(),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        questionId: integer()
            .notNull()
            .references(() => questions.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        semesterId: integer()
            .notNull()
            .references(() => semesters.id),
    },
    (table) => [unique().on(table.questionId, table.userId)],
);

export const blogposts = pgTable("blogpost", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    createdDate: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    modDate: timestamp({ withTimezone: true, mode: "string" }),
    title: varchar({ length: 255 }).notNull(),
    subtitle: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 50 }).notNull().unique(),
    author: varchar({ length: 50 }).notNull(),
    thumbnailImage: varchar({ length: 100 }).notNull(),
    body: text().notNull(),
});

export const coursegrades = pgTable("coursegrade", {
    id: serial().primaryKey(),
    average: doublePrecision(),
    aPlus: integer().notNull(),
    a: integer().notNull(),
    aMinus: integer().notNull(),
    bPlus: integer().notNull(),
    b: integer().notNull(),
    bMinus: integer().notNull(),
    cPlus: integer().notNull(),
    c: integer().notNull(),
    cMinus: integer().notNull(),
    totalEnrolled: integer().notNull(),
    courseId: integer().references(() => courses.id),
    dfw: integer().notNull(),
});

export const courseinstructorgrades = pgTable("courseinstructorgrade", {
    id: serial().primaryKey(),
    average: doublePrecision(),
    aPlus: integer().notNull(),
    a: integer().notNull(),
    aMinus: integer().notNull(),
    bPlus: integer().notNull(),
    b: integer().notNull(),
    bMinus: integer().notNull(),
    cPlus: integer().notNull(),
    c: integer().notNull(),
    cMinus: integer().notNull(),
    totalEnrolled: integer().notNull(),
    courseId: integer().references(() => courses.id),
    instructorId: integer().references(() => instructors.id),
    dfw: integer().notNull(),
});

export const departments = pgTable(
    "department",
    {
        id: serial().primaryKey(),
        name: varchar({ length: 255 }).notNull(),
        description: text().notNull(),
        website: varchar({ length: 200 }).notNull(),
        schoolId: integer()
            .notNull()
            .references(() => schools.id),
    },
    (table) => [unique().on(table.name, table.schoolId)],
);

export const disciplines = pgTable("discipline", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull().unique(),
});

export const semesters = pgTable(
    "semester",
    {
        id: serial().primaryKey(),
        year: integer().notNull(),
        season: varchar({ length: 7 }).notNull(),
        number: integer().notNull().unique(),
    },
    (table) => [
        index("year_idx").on(table.year.nullsLast(), table.season.nullsLast()),
        unique().on(table.year, table.season),
    ],
);

export const sectionInstructors = pgTable(
    "section_instructors",
    {
        id: serial().primaryKey(),
        sectionId: integer()
            .notNull()
            .references(() => sections.id),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
    },
    (table) => [unique().on(table.sectionId, table.instructorId)],
);

export const questions = pgTable("question", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    text: text().notNull(),
    created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    courseId: integer()
        .notNull()
        .references(() => courses.id),
    userId: integer()
        .notNull()
        .references(() => users.id),
    instructorId: integer()
        .notNull()
        .references(() => instructors.id),
});

export const instructorDepartments = pgTable(
    "instructor_departments",
    {
        id: serial().primaryKey(),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
        departmentId: integer()
            .notNull()
            .references(() => departments.id),
    },
    (table) => [unique().on(table.instructorId, table.departmentId)],
);

export const instructors = pgTable(
    "instructor",
    {
        id: serial().primaryKey(),
        firstName: varchar({ length: 255 }).notNull(),
        lastName: varchar({ length: 255 }).notNull(),
        email: varchar({ length: 254 }).notNull(),
        hidden: boolean().notNull(),
        fullName: varchar({ length: 511 }).notNull(),
    },
    (table) => [
        index("first_name_instructor_idx").using(
            "gin",
            table.firstName.nullsLast().op("gin_trgm_ops"),
        ),
        index("full_name_instructor_idx").using(
            "gin",
            table.fullName.nullsLast().op("gin_trgm_ops"),
        ),
        index("last_name_instructor_idx").using(
            "gin",
            table.lastName.nullsLast().op("gin_trgm_ops"),
        ),
    ],
);

export const savedcourses = pgTable(
    "savedcourse",
    {
        id: serial().primaryKey(),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        rank: integer(),
        notes: text().notNull(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
    },
    (table) => [
        index("rank_idx").on(table.rank.nullsLast()),
        unique().on(table.rank, table.userId),
        unique().on(table.courseId, table.instructorId, table.userId),
        check("savedcourse_rank_check", sql`rank >= 0`),
    ],
);

export const subdepartments = pgTable("subdepartment", {
    id: serial().primaryKey(),
    name: varchar({ length: 255 }).notNull(),
    description: text().notNull(),
    mnemonic: varchar({ length: 255 }).notNull().unique(),
    departmentId: integer()
        .notNull()
        .references(() => departments.id),
});

export const schools = pgTable("school", {
    id: serial().primaryKey(),
    name: varchar({ length: 255 }).notNull().unique(),
    description: text().notNull(),
    website: varchar({ length: 200 }).notNull(),
});

export const reviews = pgTable(
    "review",
    {
        id: serial().primaryKey(),
        text: text().notNull(),
        instructorRating: smallint("instructor_rating").notNull(),
        difficulty: smallint().notNull(),
        recommendability: smallint().notNull(),
        enjoyability: smallint().notNull(),
        hoursPerWeek: smallint().notNull(),
        amountReading: smallint().notNull(),
        amountWriting: smallint().notNull(),
        amountGroup: smallint().notNull(),
        amountHomework: smallint().notNull(),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        modified: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
        semesterId: integer()
            .notNull()
            .references(() => semesters.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        hidden: boolean().notNull(),
        email: varchar(),
    },
    (table) => [
        index("course_idx").on(
            table.courseId.nullsLast(),
            table.instructorId.nullsLast(),
        ),
        index("user_id_idx").on(
            table.userId.nullsLast(),
            table.created.desc().nullsFirst(),
        ),
        check("review_amount_group_check", sql`amount_group >= 0`),
        check("review_amount_homework_check", sql`amount_homework >= 0`),
        check("review_amount_reading_check", sql`amount_reading >= 0`),
        check("review_amount_writing_check", sql`amount_writing >= 0`),
        check("review_difficulty_check", sql`difficulty >= 0`),
        check("review_enjoyability_check", sql`enjoyability >= 0`),
        check("review_hours_per_week_check", sql`hours_per_week >= 0`),
        check("review_instructor_rating_check", sql`instructor_rating >= 0`),
        check("review_recommendability_check", sql`recommendability >= 0`),
    ],
);

export const sections = pgTable(
    "section",
    {
        id: serial().primaryKey(),
        sisSectionNumber: integer().notNull(),
        topic: text().notNull(),
        units: varchar({ length: 10 }).notNull(),
        sectionType: varchar({ length: 255 }).notNull(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        semesterId: integer()
            .notNull()
            .references(() => semesters.id),
        sectionTimes: varchar({ length: 255 }).notNull(),
        cost: varchar({ length: 255 }).notNull(),
    },
    (table) => [
        index("semester_course_idx").on(
            table.semesterId.nullsLast(),
            table.courseId.nullsLast(),
        ),
        unique().on(table.sisSectionNumber, table.semesterId),
    ],
);

export const votes = pgTable(
    "vote",
    {
        id: serial().primaryKey(),
        value: integer().notNull(),
        reviewId: integer()
            .notNull()
            .references(() => reviews.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
    },
    (table) => [unique().on(table.reviewId, table.userId)],
);

export const voteanswer = pgTable(
    "voteanswer",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        value: integer().notNull(),
        answerId: integer()
            .notNull()
            .references(() => answers.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
    },
    (table) => [unique().on(table.answerId, table.userId)],
);

export const votequestion = pgTable(
    "votequestion",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        value: integer().notNull(),
        questionId: integer()
            .notNull()
            .references(() => questions.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
    },
    (table) => [unique().on(table.questionId, table.userId)],
);

export const users = pgTable("user", {
    id: serial().primaryKey(),
    password: varchar({ length: 128 }).notNull(),
    lastLogin: timestamp({ withTimezone: true, mode: "string" }),
    isSuperuser: boolean().notNull(),
    username: varchar({ length: 150 }).notNull().unique(),
    firstName: varchar({ length: 150 }).notNull(),
    lastName: varchar({ length: 150 }).notNull(),
    email: varchar({ length: 254 }).notNull(),
    isStaff: boolean().notNull(),
    isActive: boolean().notNull(),
    dateJoined: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    computingId: varchar({ length: 20 }).notNull().unique(),
    graduationYear: integer(),
});

export const courses = pgTable(
    "course",
    {
        id: serial().primaryKey(),
        title: varchar({ length: 255 }).notNull(),
        description: text().notNull(),
        number: integer().notNull(),
        semesterLastTaughtId: integer()
            .notNull()
            .references(() => semesters.id),
        subdepartmentId: integer()
            .notNull()
            .references(() => subdepartments.id),
        combinedMnemonicNumber: varchar({ length: 255 }).notNull(),
    },
    (table) => [
        index("course_mnemonic_number_idx").using(
            "gin",
            table.combinedMnemonicNumber.nullsLast().op("gin_trgm_ops"),
        ),
        index("title_gin_index_idx").using(
            "gin",
            table.title.nullsLast().op("gin_trgm_ops"),
        ),
        unique().on(table.number, table.subdepartmentId),
    ],
);

export const courseDisciplines = pgTable(
    "course_disciplines",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        disciplineId: integer("discipline_id")
            .notNull()
            .references(() => disciplines.id),
    },
    (table) => [unique().on(table.courseId, table.disciplineId)],
);
