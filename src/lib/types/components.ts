/** Shared rating trio data used by RatingStatTrio, StatsCardTrio, CourseCard, InstructorCard */
export interface RatingTrioData {
    rating: number | null;
    difficulty: number | null;
    gpa: number | null;
}

/** Grade distribution buckets used by GradeDistributionChart */
export interface GradeBuckets {
    a_plus: number;
    a: number;
    a_minus: number;
    b_plus: number;
    b: number;
    b_minus: number;
    c_plus: number;
    c: number;
    c_minus: number;
    dfw: number;
}

/** Single breadcrumb item used by Breadcrumb component */
export interface BreadcrumbItem {
    label: string;
    href?: string;
}
