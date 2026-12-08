import { describe, it, expect, vi, beforeEach } from "vitest";
import type { CognitoIdTokenPayload } from "./verify.js";
import type { UserRow } from "$lib/server/db/queries/users.js";

/**
 * syncUserFromClaims must only map verified @virginia.edu tokens onto a
 * `users` row. Any other domain with the same local part would otherwise
 * claim the row of the UVA user who owns that computing ID.
 */

vi.mock("$env/dynamic/private", () => ({ env: {} }));

const queries = vi.hoisted(() => ({
    findUserByComputingId: vi.fn(),
    updateUser: vi.fn(),
    createUser: vi.fn(),
}));

vi.mock("$lib/server/db/queries/users.js", () => queries);

const { syncUserFromClaims } = await import("./session.js");

const existingRow = {
    id: 7,
    username: "abc1de",
    email: "abc1de@virginia.edu",
    firstName: "Real",
    lastName: "User",
    graduationYear: 2027,
    computingId: "abc1de",
} as UserRow;

// Spread args so an explicit `undefined` is not replaced by a default value.
function claims(email: string, ...rest: [emailVerified?: unknown]) {
    const emailVerified = rest.length > 0 ? rest[0] : true;
    return {
        email,
        email_verified: emailVerified,
        given_name: "Real",
        family_name: "User",
    } as unknown as CognitoIdTokenPayload;
}

function expectNoUserQueries() {
    expect(queries.findUserByComputingId).not.toHaveBeenCalled();
    expect(queries.updateUser).not.toHaveBeenCalled();
    expect(queries.createUser).not.toHaveBeenCalled();
}

describe("syncUserFromClaims", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        queries.findUserByComputingId.mockResolvedValue(existingRow);
        queries.updateUser.mockResolvedValue(undefined);
    });

    it("maps a verified UVA email onto the matching user", async () => {
        const user = await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(user?.id).toBe(7);
        expect(queries.findUserByComputingId).toHaveBeenCalledWith("abc1de");
        expect(queries.createUser).not.toHaveBeenCalled();
    });

    it("looks the user up by the lowercased computing ID", async () => {
        await syncUserFromClaims(claims("ABC1DE@Virginia.edu"));
        expect(queries.findUserByComputingId).toHaveBeenCalledWith("abc1de");
    });

    it("creates a user when none matches the computing ID", async () => {
        queries.findUserByComputingId.mockResolvedValue(null);
        queries.createUser.mockResolvedValue({ ...existingRow, id: 8 });

        const user = await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(user?.id).toBe(8);
        expect(queries.createUser).toHaveBeenCalledWith(
            expect.objectContaining({
                computingId: "abc1de",
                email: "abc1de@virginia.edu",
            }),
        );
    });

    it("accepts email_verified encoded as a string", async () => {
        const user = await syncUserFromClaims(
            claims("abc1de@virginia.edu", "true"),
        );
        expect(user?.id).toBe(7);
    });

    it("rejects another domain with the same computing ID", async () => {
        const user = await syncUserFromClaims(claims("abc1de@gmail.com"));
        expect(user).toBeNull();
        expectNoUserQueries();
    });

    it("rejects a lookalike UVA domain", async () => {
        const user = await syncUserFromClaims(
            claims("abc1de@virginia.edu.evil.com"),
        );
        expect(user).toBeNull();
        expectNoUserQueries();
    });

    it.each([false, "false", undefined])(
        "rejects an unverified email (email_verified=%s)",
        async (verified) => {
            const user = await syncUserFromClaims(
                claims("abc1de@virginia.edu", verified),
            );
            expect(user).toBeNull();
            expectNoUserQueries();
        },
    );
});
