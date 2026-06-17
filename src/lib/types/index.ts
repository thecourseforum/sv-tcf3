// Re-export database types for app code
export type {
    User,
    Course,
    Instructor,
    Review,
    Vote,
    Department,
    Subdepartment,
    School,
    Semester,
    Section,
    CourseGrade,
    CourseInstructorGrade,
    ReviewLlmSummary,
    NewUser,
    NewCourse,
    NewInstructor,
    NewReview,
    NewVote,
    NewDepartment,
    NewSubdepartment,
    NewSchool,
    NewSemester,
    NewSection,
    NewCourseGrade,
    NewCourseInstructorGrade,
    NewReviewLlmSummary,
} from "./db";

/**
 * App user type matching App.Locals shape.
 * Use this for typed access to the authenticated user in server contexts.
 */
export interface AppUser {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    graduationYear: number | null;
    computingId: string;
}
