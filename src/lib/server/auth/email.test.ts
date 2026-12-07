import { describe, it, expect } from "vitest";
import { parseUvaEmail } from "./email.js";

describe("parseUvaEmail", () => {
    it("accepts a UVA address and returns the computing ID", () => {
        expect(parseUvaEmail("abc1de@virginia.edu")).toEqual({
            email: "abc1de@virginia.edu",
            computingId: "abc1de",
        });
    });

    it("normalizes case and surrounding whitespace", () => {
        expect(parseUvaEmail("  ABC1DE@Virginia.EDU ")).toEqual({
            email: "abc1de@virginia.edu",
            computingId: "abc1de",
        });
    });

    it.each([
        ["another domain", "abc1de@gmail.com"],
        ["a subdomain", "abc1de@mail.virginia.edu"],
        ["a lookalike suffix", "abc1de@virginia.edu.evil.com"],
        ["a lookalike prefix", "abc1de@notvirginia.edu"],
        ["two @ signs", "abc1de@evil.com@virginia.edu"],
        ["no @", "abc1devirginia.edu"],
        ["an empty local part", "@virginia.edu"],
        ["a one-character local part", "a@virginia.edu"],
        ["a local part over 20 characters", `${"a".repeat(21)}@virginia.edu`],
        ["punctuation in the local part", "abc.1de@virginia.edu"],
        ["a plus tag", "abc1de+x@virginia.edu"],
        ["an empty string", ""],
    ])("rejects %s", (_label, email) => {
        expect(parseUvaEmail(email)).toBeNull();
    });

    it("rejects non-strings", () => {
        expect(parseUvaEmail(undefined)).toBeNull();
        expect(parseUvaEmail(null)).toBeNull();
        expect(parseUvaEmail(42)).toBeNull();
    });
});
