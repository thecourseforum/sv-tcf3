import { describe, it, expect } from "vitest";
import { match } from "./number";

describe("number param matcher", () => {
    describe("accepts valid digit strings", () => {
        it("accepts single digit", () => {
            expect(match("0")).toBe(true);
            expect(match("5")).toBe(true);
            expect(match("9")).toBe(true);
        });

        it("accepts multi-digit numbers", () => {
            expect(match("10")).toBe(true);
            expect(match("1110")).toBe(true);
            expect(match("12345")).toBe(true);
        });

        it("accepts numbers with leading zeros", () => {
            expect(match("001")).toBe(true);
            expect(match("007")).toBe(true);
        });
    });

    describe("rejects non-digit inputs", () => {
        it("rejects letters", () => {
            expect(match("abc")).toBe(false);
            expect(match("CS")).toBe(false);
        });

        it("rejects mixed letters and digits", () => {
            expect(match("1a")).toBe(false);
            expect(match("a1")).toBe(false);
            expect(match("12ab")).toBe(false);
        });

        it("rejects empty string", () => {
            expect(match("")).toBe(false);
        });

        it("rejects decimal numbers", () => {
            expect(match("3.14")).toBe(false);
            expect(match("1.0")).toBe(false);
        });

        it("rejects negative numbers", () => {
            expect(match("-1")).toBe(false);
            expect(match("-42")).toBe(false);
        });

        it("rejects special characters", () => {
            expect(match("1,000")).toBe(false);
            expect(match("1 000")).toBe(false);
            expect(match("+1")).toBe(false);
        });
    });
});
