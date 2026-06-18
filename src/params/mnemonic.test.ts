import { describe, it, expect } from "vitest";
import { match } from "./mnemonic";

describe("mnemonic param matcher", () => {
    describe("accepts valid mnemonics (1-5 letters, case-insensitive)", () => {
        it("accepts single letter", () => {
            expect(match("A")).toBe(true);
        });

        it("accepts two letters", () => {
            expect(match("CS")).toBe(true);
        });

        it("accepts three letters", () => {
            expect(match("ECE")).toBe(true);
        });

        it("accepts four letters", () => {
            expect(match("MATH")).toBe(true);
        });

        it("accepts five letters", () => {
            expect(match("APMA1")).toBe(false); // 5 letters would be APMAA
            expect(match("ENGRD")).toBe(true);
        });

        it("accepts lowercase (case-insensitive regex)", () => {
            expect(match("cs")).toBe(true);
            expect(match("math")).toBe(true);
            expect(match("apma")).toBe(true);
        });

        it("accepts mixed case", () => {
            expect(match("Cs")).toBe(true);
            expect(match("MaTh")).toBe(true);
        });
    });

    describe("rejects invalid inputs", () => {
        it("rejects digits", () => {
            expect(match("123")).toBe(false);
            expect(match("1")).toBe(false);
        });

        it("rejects mixed letters and digits", () => {
            expect(match("CS1")).toBe(false);
            expect(match("1CS")).toBe(false);
            expect(match("C1S")).toBe(false);
        });

        it("rejects more than 5 letters", () => {
            expect(match("ABCDEF")).toBe(false);
            expect(match("TOOLONG")).toBe(false);
        });

        it("rejects empty string", () => {
            expect(match("")).toBe(false);
        });

        it("rejects special characters", () => {
            expect(match("CS-")).toBe(false);
            expect(match("C.S")).toBe(false);
            expect(match("CS_")).toBe(false);
            expect(match("CS ")).toBe(false);
        });
    });
});
