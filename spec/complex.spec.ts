import "jasmine";
import { Complex, parseComplex } from "../src/complex";

describe("Complex toString", () => {
    it("renders a positive imaginary part with a plus sign", () => {
        expect(new Complex(1, 2).toString()).toBe("1+2j");
    });

    it("renders a negative imaginary part without an extra sign", () => {
        expect(new Complex(1, -2).toString()).toBe("1-2j");
    });

    it("renders a real-only value as the real part", () => {
        expect(new Complex(3).toString()).toBe("3");
    });

    it("renders an imaginary-only value with a j suffix", () => {
        expect(new Complex(undefined, 4).toString()).toBe("4j");
    });
});

describe("parseComplex", () => {
    it("parses real plus imaginary", () => {
        const c = parseComplex("1+2j");
        expect(c.real).toBe(1);
        expect(c.imaginary).toBe(2);
    });

    it("parses real minus imaginary", () => {
        const c = parseComplex("1-2j");
        expect(c.real).toBe(1);
        expect(c.imaginary).toBe(-2);
    });

    it("parses a negative real and negative imaginary", () => {
        const c = parseComplex("-1-2j");
        expect(c.real).toBe(-1);
        expect(c.imaginary).toBe(-2);
    });

    it("parses a plain real number", () => {
        const c = parseComplex("2.5");
        expect(c.real).toBe(2.5);
    });
});
