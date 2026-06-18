/**
 * Query module re-exports.
 * Import from '$lib/server/db/queries' in route load functions.
 */

export {
    getCourseByMnemonicNumber,
    getCourseInstructors,
    listCoursesBySubdepartment,
    type CourseDetail,
    type CourseInstructorSummary,
    type CourseListItem,
} from "./courses";

export {
    getInstructorById,
    type InstructorDetail,
    type InstructorCourseBreakdown,
} from "./instructors";

export {
    getReviewsForCourseInstructor,
    countReviewsForCourseInstructor,
    getReviewsByUser,
    type ReviewListItem,
    type UserReviewItem,
    type UserReviewsResult,
} from "./reviews";

export {
    getCourseInstructorGrades,
    getCourseGrades,
    type GradeBuckets,
} from "./grades";

export {
    searchCourses,
    searchInstructors,
    searchSubdepartments,
    searchAll,
    type CourseSearchResult,
    type InstructorSearchResult,
    type SubdepartmentSearchResult,
    type SearchAllResult,
} from "./search";

export {
    getSchoolsWithDepartments,
    advancedSearch,
    type BrowseSchool,
    type BrowseDepartment,
    type AdvancedSearchFilters,
    type AdvancedSearchCourse,
} from "./browse";

export { getMePersonalization, type MePersonalizationData } from "./me";

export {
    formatSemesterLabel,
    formatMnemonicNumber,
    paginate,
    type PaginatedResult,
    type ReviewSortMethod,
    RATING_FORMULA,
    ratingFormulaSql,
} from "./helpers";
