/**
 * Mock for $env/dynamic/private used by integration tests.
 * Provides env.DATABASE_URL from process.env so the real db/index.ts works.
 */
export const env = {
    DATABASE_URL: process.env.DATABASE_URL ?? "",
};
