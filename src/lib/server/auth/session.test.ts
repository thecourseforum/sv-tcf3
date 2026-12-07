import { describe, it, expect, vi, beforeEach } from "vitest";
import type { CognitoIdTokenPayload } from "./verify.js";

/**
 * syncUserFromClaims must only map verified @virginia.edu tokens onto a
 * `users` row. Any other domain with the same local part would otherwise
 * claim the row of the UVA user who owns that computing ID.
 */

vi.mock("$env/dynamic/private", () => ({ env: {} }));

const existingRow = {
    id: 7,
    username: "abc1de",
    email: "abc1de@virginia.edu",
    firstName: "Real",
    lastName: "User",
    graduationYear: 2027,
    computingId: "abc1de",
};

const limit = vi.fn();
const updateWhere = vi.fn();
const db = {
    select: vi.fn(() => ({
        from: () => ({ where: () => ({ limit }) }),
    })),
    update: vi.fn(() => ({ set: () => ({ where: updateWhere }) })),
    insert: vi.fn(),
};

vi.mock("$lib/server/db/index.js", () => ({ db }));

const { syncUserFromClaims } = await import("./session.js");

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

describe("syncUserFromClaims", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        limit.mockResolvedValue([existingRow]);
        updateWhere.mockResolvedValue(undefined);
    });

    it("maps a verified UVA email onto the matching user", async () => {
        const user = await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(user?.id).toBe(7);
        expect(db.select).toHaveBeenCalledOnce();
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
        expect(db.select).not.toHaveBeenCalled();
        expect(db.update).not.toHaveBeenCalled();
        expect(db.insert).not.toHaveBeenCalled();
    });

    it("rejects a lookalike UVA domain", async () => {
        const user = await syncUserFromClaims(
            claims("abc1de@virginia.edu.evil.com"),
        );
        expect(user).toBeNull();
        expect(db.select).not.toHaveBeenCalled();
    });

    it.each([false, "false", undefined])(
        "rejects an unverified email (email_verified=%s)",
        async (verified) => {
            const user = await syncUserFromClaims(
                claims("abc1de@virginia.edu", verified),
            );
            expect(user).toBeNull();
            expect(db.select).not.toHaveBeenCalled();
        },
    );
});
