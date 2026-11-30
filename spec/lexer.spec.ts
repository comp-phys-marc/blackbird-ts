import "jasmine";
import Lexer from "../src/lexer";
import { Token } from "../src/token";
import { Complex } from "../src/complex";

function lex(source: string) {
    return new Lexer(source, 0).lex();
}

describe("Lexer", () => {
    it("lexes the program name", () => {
        expect(lex("name Foo\n")).toEqual([
            [Token.Name, "Foo"],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes the version", () => {
        expect(lex("version 1.0\n")).toEqual([
            [Token.Version, "1.0"],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes an int declaration", () => {
        expect(lex("int a = 5\n")).toEqual([
            [Token.TypeInt],
            [Token.Identifier, "a"],
            [Token.Assign],
            [Token.Int, 5],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a float declaration", () => {
        expect(lex("float b = 1.5\n")).toEqual([
            [Token.TypeFloat],
            [Token.Identifier, "b"],
            [Token.Assign],
            [Token.Float, 1.5],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a negative float", () => {
        expect(lex("float f = -2.5\n")).toEqual([
            [Token.TypeFloat],
            [Token.Identifier, "f"],
            [Token.Assign],
            [Token.Float, -2.5],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a complex declaration", () => {
        expect(lex("complex c = 1+2j\n")).toEqual([
            [Token.TypeComplex],
            [Token.Identifier, "c"],
            [Token.Assign],
            [Token.Complex, new Complex(1, 2)],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a bool declaration", () => {
        expect(lex("bool t = True\n")).toEqual([
            [Token.TypeBool],
            [Token.Identifier, "t"],
            [Token.Assign],
            [Token.True],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a string declaration with its quotes", () => {
        expect(lex('str s = "hi"\n')).toEqual([
            [Token.TypeStr],
            [Token.Identifier, "s"],
            [Token.Assign],
            [Token.String, '"hi"'],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes multiplication, division, powers and functions", () => {
        expect(lex("float z = sqrt(pi) * 2 / 4 ** 2\n")).toEqual([
            [Token.TypeFloat],
            [Token.Identifier, "z"],
            [Token.Assign],
            [Token.Sqrt],
            [Token.Lbrac],
            [Token.Pi],
            [Token.Rbrac],
            [Token.Times],
            [Token.Int, 2],
            [Token.Divide],
            [Token.Int, 4],
            [Token.Pwr],
            [Token.Int, 2],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes an operator application on a register list", () => {
        expect(lex("Sgate(0.5, 0.1) | [0, 1]\n")).toEqual([
            [Token.Identifier, "Sgate"],
            [Token.Lbrac],
            [Token.Float, 0.5],
            [Token.Comma],
            [Token.Float, 0.1],
            [Token.Rbrac],
            [Token.Apply],
            [Token.Lsqbrac],
            [Token.Int, 0],
            [Token.Comma],
            [Token.Int, 1],
            [Token.Rsqbrac],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a target with parameters", () => {
        expect(lex("target gaussian (shots=10)\n")).toEqual([
            [Token.Target, "gaussian"],
            [Token.Lbrac],
            [Token.Identifier, "shots"],
            [Token.Assign],
            [Token.Int, 10],
            [Token.Rbrac],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("lexes a comment", () => {
        expect(lex("# comment\nint a = 1\n")).toEqual([
            [Token.Comment, " comment"],
            [Token.Newline],
            [Token.TypeInt],
            [Token.Identifier, "a"],
            [Token.Assign],
            [Token.Int, 1],
            [Token.Newline],
            [Token.EndOfFile]
        ] as any);
    });

    it("returns no tokens for empty input", () => {
        expect(lex("")).toEqual([] as any);
    });
});
