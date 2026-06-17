import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type {
    users,
    courses,
    instructors,
    reviews,
    votes,
    departments,
    subdepartments,
    schools,
    semesters,
    sections,
    courseGrades,
    courseInstructorGrades,
    reviewLlmSummaries,
} from "$lib/server/db/schema";

// Select types (reading from DB)
export type User = InferSelectModel<typeof users>;
export type Course = InferSelectModel<typeof courses>;
export type Instructor = InferSelectModel<typeof instructors>;
export type Review = InferSelectModel<typeof reviews>;
export type Vote = InferSelectModel<typeof votes>;
export type Department = InferSelectModel<typeof departments>;
export type Subdepartment = InferSelectModel<typeof subdepartments>;
export type School = InferSelectModel<typeof schools>;
export type Semester = InferSelectModel<typeof semesters>;
export type Section = InferSelectModel<typeof sections>;
export type CourseGrade = InferSelectModel<typeof courseGrades>;
export type CourseInstructorGrade = InferSelectModel<
    typeof courseInstructorGrades
>;
export type ReviewLlmSummary = InferSelectModel<typeof reviewLlmSummaries>;

// Insert types (writing to DB)
export type NewUser = InferInsertModel<typeof users>;
export type NewCourse = InferInsertModel<typeof courses>;
export type NewInstructor = InferInsertModel<typeof instructors>;
export type NewReview = InferInsertModel<typeof reviews>;
export type NewVote = InferInsertModel<typeof votes>;
export type NewDepartment = InferInsertModel<typeof departments>;
export type NewSubdepartment = InferInsertModel<typeof subdepartments>;
export type NewSchool = InferInsertModel<typeof schools>;
export type NewSemester = InferInsertModel<typeof semesters>;
export type NewSection = InferInsertModel<typeof sections>;
export type NewCourseGrade = InferInsertModel<typeof courseGrades>;
export type NewCourseInstructorGrade = InferInsertModel<
    typeof courseInstructorGrades
>;
export type NewReviewLlmSummary = InferInsertModel<typeof reviewLlmSummaries>;
