import { relations } from "drizzle-orm/relations";
import {
    users,
    socialAuthUsersocialauth,
    questions,
    answers,
    semesters,
    courses,
    coursegrades,
    courseinstructorgrades,
    instructors,
    schools,
    departments,
    sectionInstructors,
    sections,
    instructorDepartments,
    savedcourses,
    subdepartments,
    reviews,
    votes,
    voteanswer,
    votequestion,
    courseDisciplines,
    disciplines,
} from "./schema";

export const socialAuthUsersocialauthRelations = relations(
    socialAuthUsersocialauth,
    ({ one }) => ({
        user: one(users, {
            fields: [socialAuthUsersocialauth.userId],
            references: [users.id],
        }),
    }),
);

export const userRelations = relations(users, ({ many }) => ({
    socialAuthUsersocialauths: many(socialAuthUsersocialauth),
    answers: many(answers),
    questions: many(questions),
    savedcourses: many(savedcourses),
    reviews: many(reviews),
    votes: many(votes),
    voteanswers: many(voteanswer),
    votequestions: many(votequestion),
}));

export const answerRelations = relations(answers, ({ one, many }) => ({
    question: one(questions, {
        fields: [answers.questionId],
        references: [questions.id],
    }),
    semester: one(semesters, {
        fields: [answers.semesterId],
        references: [semesters.id],
    }),
    user: one(users, {
        fields: [answers.userId],
        references: [users.id],
    }),
    voteanswers: many(voteanswer),
}));

export const questionRelations = relations(questions, ({ one, many }) => ({
    answers: many(answers),
    course: one(courses, {
        fields: [questions.courseId],
        references: [courses.id],
    }),
    instructor: one(instructors, {
        fields: [questions.instructorId],
        references: [instructors.id],
    }),
    user: one(users, {
        fields: [questions.userId],
        references: [users.id],
    }),
    votequestions: many(votequestion),
}));

export const semesterRelations = relations(semesters, ({ many }) => ({
    answers: many(answers),
    reviews: many(reviews),
    sections: many(sections),
    courses: many(courses),
}));

export const coursegradeRelations = relations(coursegrades, ({ one }) => ({
    course: one(courses, {
        fields: [coursegrades.courseId],
        references: [courses.id],
    }),
}));

export const courseRelations = relations(courses, ({ one, many }) => ({
    coursegrades: many(coursegrades),
    courseinstructorgrades: many(courseinstructorgrades),
    questions: many(questions),
    savedcourses: many(savedcourses),
    reviews: many(reviews),
    sections: many(sections),
    semester: one(semesters, {
        fields: [courses.semesterLastTaughtId],
        references: [semesters.id],
    }),
    subdepartment: one(subdepartments, {
        fields: [courses.subdepartmentId],
        references: [subdepartments.id],
    }),
    courseDisciplines: many(courseDisciplines),
}));

export const courseinstructorgradeRelations = relations(
    courseinstructorgrades,
    ({ one }) => ({
        course: one(courses, {
            fields: [courseinstructorgrades.courseId],
            references: [courses.id],
        }),
        instructor: one(instructors, {
            fields: [courseinstructorgrades.instructorId],
            references: [instructors.id],
        }),
    }),
);

export const instructorRelations = relations(instructors, ({ many }) => ({
    courseinstructorgrades: many(courseinstructorgrades),
    sectionInstructors: many(sectionInstructors),
    questions: many(questions),
    instructorDepartments: many(instructorDepartments),
    savedcourses: many(savedcourses),
    reviews: many(reviews),
}));

export const departmentRelations = relations(departments, ({ one, many }) => ({
    school: one(schools, {
        fields: [departments.schoolId],
        references: [schools.id],
    }),
    instructorDepartments: many(instructorDepartments),
    subdepartments: many(subdepartments),
}));

export const schoolRelations = relations(schools, ({ many }) => ({
    departments: many(departments),
}));

export const sectionInstructorsRelations = relations(
    sectionInstructors,
    ({ one }) => ({
        instructor: one(instructors, {
            fields: [sectionInstructors.instructorId],
            references: [instructors.id],
        }),
        section: one(sections, {
            fields: [sectionInstructors.sectionId],
            references: [sections.id],
        }),
    }),
);

export const sectionRelations = relations(sections, ({ one, many }) => ({
    sectionInstructors: many(sectionInstructors),
    course: one(courses, {
        fields: [sections.courseId],
        references: [courses.id],
    }),
    semester: one(semesters, {
        fields: [sections.semesterId],
        references: [semesters.id],
    }),
}));

export const instructorDepartmentsRelations = relations(
    instructorDepartments,
    ({ one }) => ({
        department: one(departments, {
            fields: [instructorDepartments.departmentId],
            references: [departments.id],
        }),
        instructor: one(instructors, {
            fields: [instructorDepartments.instructorId],
            references: [instructors.id],
        }),
    }),
);

export const savedcourseRelations = relations(savedcourses, ({ one }) => ({
    course: one(courses, {
        fields: [savedcourses.courseId],
        references: [courses.id],
    }),
    instructor: one(instructors, {
        fields: [savedcourses.instructorId],
        references: [instructors.id],
    }),
    user: one(users, {
        fields: [savedcourses.userId],
        references: [users.id],
    }),
}));

export const subdepartmentRelations = relations(
    subdepartments,
    ({ one, many }) => ({
        department: one(departments, {
            fields: [subdepartments.departmentId],
            references: [departments.id],
        }),
        courses: many(courses),
    }),
);

export const reviewRelations = relations(reviews, ({ one, many }) => ({
    course: one(courses, {
        fields: [reviews.courseId],
        references: [courses.id],
    }),
    instructor: one(instructors, {
        fields: [reviews.instructorId],
        references: [instructors.id],
    }),
    semester: one(semesters, {
        fields: [reviews.semesterId],
        references: [semesters.id],
    }),
    user: one(users, {
        fields: [reviews.userId],
        references: [users.id],
    }),
    votes: many(votes),
}));

export const voteRelations = relations(votes, ({ one }) => ({
    review: one(reviews, {
        fields: [votes.reviewId],
        references: [reviews.id],
    }),
    user: one(users, {
        fields: [votes.userId],
        references: [users.id],
    }),
}));

export const voteanswerRelations = relations(voteanswer, ({ one }) => ({
    answer: one(answers, {
        fields: [voteanswer.answerId],
        references: [answers.id],
    }),
    user: one(users, {
        fields: [voteanswer.userId],
        references: [users.id],
    }),
}));

export const votequestionRelations = relations(votequestion, ({ one }) => ({
    question: one(questions, {
        fields: [votequestion.questionId],
        references: [questions.id],
    }),
    user: one(users, {
        fields: [votequestion.userId],
        references: [users.id],
    }),
}));

export const courseDisciplinesRelations = relations(
    courseDisciplines,
    ({ one }) => ({
        course: one(courses, {
            fields: [courseDisciplines.courseId],
            references: [courses.id],
        }),
        discipline: one(disciplines, {
            fields: [courseDisciplines.disciplineId],
            references: [disciplines.id],
        }),
    }),
);

export const disciplineRelations = relations(disciplines, ({ many }) => ({
    courseDisciplines: many(courseDisciplines),
}));
