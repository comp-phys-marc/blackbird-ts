import "jasmine";
import {
    Token, lookup, lookupType, inverseParamLookup, notParam, notNestedParam, typeName
} from "../src/token";

describe("token lookups", () => {
    it("maps keywords to their tokens", () => {
        expect(lookup("name")).toBe(Token.Name);
        expect(lookup("version")).toBe(Token.Version);
        expect(lookup("include")).toBe(Token.Include);
    });

    it("maps unknown words to Identifier", () => {
        expect(lookup("whatever")).toBe(Token.Identifier);
    });

    it("maps type keywords to type tokens", () => {
        expect(lookupType("int")).toBe(Token.TypeInt);
        expect(lookupType("float")).toBe(Token.TypeFloat);
        expect(lookupType("array")).toBe(Token.TypeArray);
    });

    it("maps unknown type words to Illegal", () => {
        expect(lookupType("whatever")).toBe(Token.Illegal);
    });

    it("inverts parameter tokens back to their source text", () => {
        expect(inverseParamLookup(Token.Sqrt)).toBe("sqrt");
        expect(inverseParamLookup(Token.Plus)).toBe("+");
        expect(inverseParamLookup(Token.Pi)).toBe("pi");
    });
});

describe("parameter classification", () => {
    it("accepts values and parameter keywords as parameters", () => {
        expect(notParam(Token.Int)).toBe(false);
        expect(notParam(Token.Float)).toBe(false);
        expect(notParam(Token.Complex)).toBe(false);
        expect(notParam(Token.Identifier)).toBe(false);
        expect(notParam(Token.Sqrt)).toBe(false);
        expect(notParam(Token.Plus)).toBe(false);
    });

    it("rejects structural tokens as parameters", () => {
        expect(notParam(Token.Rbrac)).toBe(true);
        expect(notParam(Token.Newline)).toBe(true);
        expect(notParam(Token.Apply)).toBe(true);
    });

    it("recognizes nested function parameters", () => {
        expect(notNestedParam(Token.Sqrt)).toBe(false);
        expect(notNestedParam(Token.Log)).toBe(false);
        expect(notNestedParam(Token.Times)).toBe(true);
    });
});

describe("typeName", () => {
    it("names the complex type", () => {
        expect(typeName(Token.Complex)).toBe("Complex");
    });
});
