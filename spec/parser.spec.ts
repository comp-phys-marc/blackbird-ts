import "jasmine";
import Lexer from "../src/lexer";
import Parser from "../src/parser";
import {
    ApplyOperator, Float, Measure, Name, Target, Version, Pi, Sqrt, Power, Times, Expression
} from "../src/ast";
import {
    BadArrayError, BadParameterError
} from "../src/errors";

function parse(source: string) {
    return new Parser(new Lexer(source, 0).lex()).parse();
}

/** The error thrown while parsing a source string, or undefined if it parses. */
function thrown(source: string): any {
    try {
        parse(source);
    } catch (e) {
        return e;
    }
    return undefined;
}

/** Plain-object view of an AST, so expectations can be written as literals. */
function plain(source: string) {
    return JSON.parse(JSON.stringify(parse(source)));
}

describe("Parser headers", () => {
    it("parses the program name", () => {
        const ast = parse("name Foo\n");
        expect(ast.length).toBe(1);
        expect(ast[0]).toBeInstanceOf(Name);
        expect(plain("name Foo\n")).toEqual([{ val: "Foo" }]);
    });

    it("parses the version", () => {
        const ast = parse("version 1.0\n");
        expect(ast[0]).toBeInstanceOf(Version);
        expect(plain("version 1.0\n")).toEqual([{ val: "1.0" }]);
    });

    it("parses a target with parameters", () => {
        const ast = parse("target gaussian (shots=10)\n");
        expect(ast[0]).toBeInstanceOf(Target);
        expect(plain("target gaussian (shots=10)\n")).toEqual([
            { val: "gaussian", params: [[{ val: "shots" }, {}, { val: 10 }]] }
        ]);
    });

    it("parses a target without parameters", () => {
        expect(plain("target fock\n")).toEqual([{ val: "fock", params: [] }]);
    });

    it("parses several statements in order", () => {
        const ast = parse("name Foo\nversion 1.0\ntarget fock\n");
        expect(ast.map(node => node.constructor.name)).toEqual(["Name", "Version", "Target"]);
    });
});

describe("Parser variables", () => {
    it("parses an int declaration", () => {
        expect(plain("int a = 5\n")).toEqual([
            { name: "a", val: { elements: [{ val: 5 }] } }
        ]);
    });

    it("parses a float declaration", () => {
        const ast = parse("float b = 1.5\n");
        expect(ast[0]).toBeInstanceOf(Float);
        expect(plain("float b = 1.5\n")).toEqual([
            { name: "b", val: { elements: [{ val: 1.5 }] } }
        ]);
    });

    it("parses a string declaration", () => {
        expect(plain('str s = "hi"\n')).toEqual([
            { name: "s", val: { elements: [{ val: '"hi"' }] } }
        ]);
    });

    it("parses a bool declaration", () => {
        expect(plain("bool t = True\n")).toEqual([
            { name: "t", val: { elements: [{ val: true }] } }
        ]);
    });

    it("parses a complex declaration", () => {
        expect(plain("complex c = 1+2j\n")).toEqual([
            { name: "c", val: { elements: [{ val: { real: 1, imaginary: 2 } }] } }
        ]);
    });
});

describe("Parser expressions", () => {
    it("parses pi", () => {
        expect(((parse("float z = pi\n")[0] as Float).val as Expression).elements[0])
            .toBeInstanceOf(Pi);
        expect(plain("float z = pi\n")).toEqual([
            { name: "z", val: { elements: [{}] } }
        ]);
    });

    it("parses sqrt of a number", () => {
        expect(((parse("float x = sqrt(2)\n")[0] as Float).val as Expression).elements[0])
            .toBeInstanceOf(Sqrt);
        expect(plain("float x = sqrt(2)\n")).toEqual([
            { name: "x", val: { elements: [{ param: [[{ val: 2 }]] }] } }
        ]);
    });

    it("keeps operator order in a power expression", () => {
        expect(((parse("float e = 2 ** 3\n")[0] as Float).val as Expression).elements[1])
            .toBeInstanceOf(Power);
        expect(plain("float e = 2 ** 3\n")).toEqual([
            { name: "e", val: { elements: [{ val: 2 }, {}, { val: 3 }] } }
        ]);
    });

    it("keeps operands and operators in a product", () => {
        expect(((parse("float p = 2 * 3\n")[0] as Float).val as Expression).elements[1])
            .toBeInstanceOf(Times);
        expect(plain("float p = 2 * 3\n")).toEqual([
            { name: "p", val: { elements: [{ val: 2 }, {}, { val: 3 }] } }
        ]);
    });
});

describe("Parser operators and measurements", () => {
    it("parses a gate with two parameters on one register", () => {
        const ast = parse("Sgate(0.5, 0.1) | 1\n");
        expect(ast[0]).toBeInstanceOf(ApplyOperator);
        expect(plain("Sgate(0.5, 0.1) | 1\n")).toEqual([
            {
                name: "Sgate",
                registers: [{ val: 1 }],
                params: [[{ val: 0.5 }], [{ val: 0.1 }]]
            }
        ]);
    });

    it("parses a gate on a register list", () => {
        expect(plain("BSgate(0.1, 0.2) | [0, 1]\n")).toEqual([
            {
                name: "BSgate",
                registers: [{ val: 0 }, { val: 1 }],
                params: [[{ val: 0.1 }], [{ val: 0.2 }]]
            }
        ]);
    });

    it("parses a state preparation", () => {
        expect(plain("Fock(2) | 0\n")).toEqual([
            { name: "Fock", registers: [{ val: 0 }], params: [[{ val: 2 }]] }
        ]);
    });

    it("parses a state preparation without parameters", () => {
        expect(plain("Vac | 0\n")).toEqual([
            { name: "Vac", registers: [{ val: 0 }] }
        ]);
    });

    it("parses a measurement", () => {
        const ast = parse("MeasureX | 0\n");
        expect(ast[0]).toBeInstanceOf(Measure);
        expect(plain("MeasureX | 0\n")).toEqual([
            { name: "MeasureX", registers: [{ val: 0 }] }
        ]);
    });

    it("parses a measurement with empty parentheses", () => {
        expect(plain("MeasureFock() | 0\n")).toEqual([
            { name: "MeasureFock", registers: [{ val: 0 }], params: [] }
        ]);
    });

    it("references a declared variable as a parameter", () => {
        expect(plain("float a = 0.3\nDgate(a) | 0\n")[1]).toEqual({
            name: "Dgate",
            registers: [{ val: 0 }],
            params: [[{ val: "a" }]]
        });
    });
});

describe("Parser errors", () => {
    it("rejects an unclosed parameter list", () => {
        expect(thrown("Sgate(0.5 | 1\n")).toBe(BadParameterError);
    });

    it("rejects a bare array keyword", () => {
        expect(thrown("array\n")).toBe(BadArrayError);
    });
});
