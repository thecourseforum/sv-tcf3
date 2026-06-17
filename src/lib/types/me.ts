export interface MePersonalization {
    isAuthenticated: boolean;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
        graduationYear?: string;
    } | null;
    /** Map of reviewId -> vote direction the user has cast */
    votes: Record<string, -1 | 1>;
    /** Set of reviewIds the user owns */
    ownedReviewIds: Set<string>;
}

export const ANONYMOUS_ME: MePersonalization = {
    isAuthenticated: false,
    user: null,
    votes: {},
    ownedReviewIds: new Set(),
};
