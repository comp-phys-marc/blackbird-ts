import "jasmine";
import Lexer from "../src/lexer";
import Parser from "../src/parser";
import {
    ApplyOperator, Float, Measure, Name, Target, Version, Pi, Sqrt, Power, Times, Expression,
    Sin, Cos, Tan, ArcSin, ArcCos, ArcTan, Sinh, Cosh, Tanh, ArcSinh, ArcCosh, ArcTanh,
    Log, Exp, Arr, Include, Str, Bool, Comp
} from "../src/ast";
import {
    BadArrayError, BadParameterError, BadTypeError, BadArgumentError, BadMeasurementError,
    BadOperatorError, BadIntError, BadFloatError, BadBoolError, BadStrError, BadComplexError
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
        expect(parse("target fock\n")[0]).toBeInstanceOf(Target);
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
        expect(parse('str s = "hi"\n')[0]).toBeInstanceOf(Str);
        expect(plain('str s = "hi"\n')).toEqual([
            { name: "s", val: { elements: [{ val: '"hi"' }] } }
        ]);
    });

    it("parses a bool declaration", () => {
        expect(parse("bool t = True\n")[0]).toBeInstanceOf(Bool);
        expect(plain("bool t = True\n")).toEqual([
            { name: "t", val: { elements: [{ val: true }] } }
        ]);
    });

    it("parses a complex declaration", () => {
        expect(parse("complex c = 1+2j\n")[0]).toBeInstanceOf(Comp);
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
        expect(parse("BSgate(0.1, 0.2) | [0, 1]\n")[0]).toBeInstanceOf(ApplyOperator);
        expect(plain("BSgate(0.1, 0.2) | [0, 1]\n")).toEqual([
            {
                name: "BSgate",
                registers: [{ val: 0 }, { val: 1 }],
                params: [[{ val: 0.1 }], [{ val: 0.2 }]]
            }
        ]);
    });

    it("parses a state preparation", () => {
        expect(parse("Fock(2) | 0\n")[0]).toBeInstanceOf(ApplyOperator);
        expect(plain("Fock(2) | 0\n")).toEqual([
            { name: "Fock", registers: [{ val: 0 }], params: [[{ val: 2 }]] }
        ]);
    });

    it("parses a state preparation without parameters", () => {
        expect(parse("Vac | 0\n")[0]).toBeInstanceOf(ApplyOperator);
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
        expect(parse("MeasureFock() | 0\n")[0]).toBeInstanceOf(Measure);
        expect(plain("MeasureFock() | 0\n")).toEqual([
            { name: "MeasureFock", registers: [{ val: 0 }], params: [] }
        ]);
    });

    it("references a declared variable as a parameter", () => {
        expect(parse("float a = 0.3\nDgate(a) | 0\n")[1]).toBeInstanceOf(ApplyOperator);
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

describe("Parser math functions", () => {
    const fns: [string, any][] = [
        ["sin", Sin], ["cos", Cos], ["tan", Tan],
        ["arcsin", ArcSin], ["arccos", ArcCos], ["arctan", ArcTan],
        ["sinh", Sinh], ["cosh", Cosh], ["tanh", Tanh],
        ["arcsinh", ArcSinh], ["arccosh", ArcCosh], ["arctanh", ArcTanh],
        ["log", Log], ["exp", Exp]
    ];
    fns.forEach(([fname, cls]) => {
        it(`parses ${fname} of a number`, () => {
            const source = `float x = ${fname}(1)\n`;
            const element = ((parse(source)[0] as Float).val as Expression).elements[0];
            expect(element).toBeInstanceOf(cls);
            expect(plain(source)).toEqual([
                { name: "x", val: { elements: [{ param: [[{ val: 1 }]] }] } }
            ]);
        });
    });
});

describe("Parser arrays", () => {
    it("parses an int array", () => {
        const ast = parse("int array A[2] =\n1, 2\n\n");
        expect(ast[0]).toBeInstanceOf(Arr);
        const arr = ast[0] as Arr<any>;
        expect(arr.name).toBe("A");
        expect(arr.size.length).toBe(1);
        expect((arr.size[0] as any).val).toBe(2);
        expect(arr.vals.map(row => row.map((v: any) => v.val))).toEqual([[1], [2]]);
    });

    it("parses a two-dimensional float array", () => {
        const ast = parse("float array B[2, 2] =\n1.5, 2.5\n3.5, 4.5\n\n");
        expect(ast[0]).toBeInstanceOf(Arr);
        const arr = ast[0] as Arr<any>;
        expect(arr.size.map((dim: any) => dim.val)).toEqual([2, 2]);
        expect(arr.vals.map(row => row.map((v: any) => v.val))).toEqual([[1.5], [2.5], [3.5], [4.5]]);
    });

    it("parses a complex array", () => {
        const ast = parse("complex array C[2] =\n1+2j, 3-4j\n\n");
        expect(ast[0]).toBeInstanceOf(Arr);
        expect(plain("complex array C[2] =\n1+2j, 3-4j\n\n")).toEqual([
            {
                name: "C",
                vals: [[{ val: { real: 1, imaginary: 2 } }], [{ val: { real: 3, imaginary: -4 } }]],
                size: [{ val: 2 }],
                type: "Complex"
            }
        ]);
    });

    it("parses an untyped array", () => {
        const ast = parse("array D[2] =\n1, 2\n\n");
        expect(ast[0]).toBeInstanceOf(Arr);
        expect(plain("array D[2] =\n1, 2\n\n")).toEqual([
            { name: "D", vals: [[{ val: 1 }], [{ val: 2 }]], size: [{ val: 2 }] }
        ]);
    });

    it("resumes parsing after an array", () => {
        const ast = parse("int array A[1] =\n5\n\nname After\n");
        expect(ast[0]).toBeInstanceOf(Arr);
        expect(ast[1]).toBeInstanceOf(Name);
        expect((ast[1] as Name).val).toBe("After");
    });
});

describe("Parser registers and includes", () => {
    it("parses a gate on indexed registers", () => {
        const ast = parse("BSgate(0.1, 0.2) | (q[0], q[1])\n");
        expect(ast[0]).toBeInstanceOf(ApplyOperator);
        expect(plain("BSgate(0.1, 0.2) | (q[0], q[1])\n")).toEqual([
            {
                name: "BSgate",
                registers: [{ id: "q", index: 0 }, { id: "q", index: 1 }],
                params: [[{ val: 0.1 }], [{ val: 0.2 }]]
            }
        ]);
    });

    it("parses a measurement on indexed registers", () => {
        const ast = parse("MeasureX | (q[2])\n");
        expect(ast[0]).toBeInstanceOf(Measure);
        expect(plain("MeasureX | (q[2])\n")).toEqual([
            { name: "MeasureX", registers: [{ id: "q", index: 2 }] }
        ]);
    });

    it("parses a measurement on an integer register list", () => {
        const ast = parse("MeasureFock | [0, 1]\n");
        expect(ast[0]).toBeInstanceOf(Measure);
        expect(plain("MeasureFock | [0, 1]\n")).toEqual([
            { name: "MeasureFock", registers: [{ val: 0 }, { val: 1 }] }
        ]);
    });

    it("parses an include", () => {
        const ast = parse("include someinc\n");
        expect(ast[0]).toBeInstanceOf(Include);
        expect(plain("include someinc\n")).toEqual([{ val: "someinc" }]);
    });
});

describe("Parser error types", () => {
    it("rejects a mistyped array element", () => {
        expect(thrown("int array A[2] =\n1.5, 2\n\n")).toBe(BadTypeError);
    });

    it("rejects a non-integer register index", () => {
        expect(thrown("MeasureX | (q[a])\n")).toBe(BadArgumentError);
    });

    it("rejects an unclosed register index", () => {
        expect(thrown("MeasureX | (q[0)\n")).toBe(BadArgumentError);
    });

    it("rejects a measurement with no application", () => {
        expect(thrown("MeasureX 0\n")).toBe(BadMeasurementError);
    });

    it("rejects an unknown operator", () => {
        expect(thrown("NotAGate | 0\n")).toBe(BadOperatorError);
    });

    it("rejects a malformed int declaration", () => {
        expect(thrown("int = 5\n")).toBe(BadIntError);
    });

    it("rejects a malformed float declaration", () => {
        expect(thrown("float = 5\n")).toBe(BadFloatError);
    });

    it("rejects a malformed bool declaration", () => {
        expect(thrown("bool = True\n")).toBe(BadBoolError);
    });

    it("rejects a malformed str declaration", () => {
        expect(thrown("str = 5\n")).toBe(BadStrError);
    });

    it("rejects a malformed complex declaration", () => {
        expect(thrown("complex = 5\n")).toBe(BadComplexError);
    });

    it("rejects a non-parameter token in a parameter list", () => {
        expect(thrown("Sgate(int) | 1\n")).toBe(BadParameterError);
    });

    it("rejects an array with no name", () => {
        expect(thrown("array = 5\n")).toBe(BadArrayError);
    });
});
