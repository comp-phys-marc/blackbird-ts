import "jasmine";
import {
    AstNode, Id, Device, Include, Operator, Arr, Register, Int,
    Name, Version, Target, Measure, ApplyOperator, Parameter, Float, Str,
    Comp, Bool, Variable, Pi, Minus, Plus, Times, Equals, Divide, Power,
    Expression, Tan, Cos, Sin, Tanh, Cosh, Sinh, ArcTan, ArcCos, ArcSin,
    ArcTanh, ArcCosh, ArcSinh, Exp, Log, Sqrt
} from "../src/ast";
import { Complex } from "../src/complex";

describe("AST node construction", () => {
    it("builds an identifier node", () => {
        const node = new Id("alpha");
        expect(node).toBeInstanceOf(Id);
        expect(node.id).toBe("alpha");
    });

    it("builds a device node", () => {
        const node = new Device("gaussian");
        expect(node).toBeInstanceOf(Device);
        expect(node.val).toBe("gaussian");
    });

    it("builds an include node", () => {
        const node = new Include("commonops");
        expect(node).toBeInstanceOf(Include);
        expect(node.val).toBe("commonops");
    });

    it("builds an operator node with registers, params and body", () => {
        const registers = [new Register("q", 0)];
        const node = new Operator("Custom", registers, ["theta"], []);
        expect(node).toBeInstanceOf(Operator);
        expect(node.name).toBe("Custom");
        expect(node.registers).toBe(registers);
        expect(node.params).toEqual(["theta"]);
        expect(node.nodes).toEqual([]);
    });

    it("builds an array node with size and values", () => {
        const size = [new Int(2)];
        const vals = [new Int(1), new Int(2)];
        const node = new Arr("A", vals, size, "Int");
        expect(node).toBeInstanceOf(Arr);
        expect(node.name).toBe("A");
        expect(node.vals).toBe(vals);
        expect(node.size).toBe(size);
        expect(node.type).toBe("Int");
    });

    it("builds a register node with an index", () => {
        const node = new Register("q", 3);
        expect(node).toBeInstanceOf(Register);
        expect(node.id).toBe("q");
        expect(node.index).toBe(3);
    });
});

describe("AST node construction, remaining node types", () => {
    it("builds name and version nodes", () => {
        const name = new Name("MyProgram");
        expect(name).toBeInstanceOf(Name);
        expect(name).toBeInstanceOf(AstNode);
        expect(name.val).toBe("MyProgram");
        const version = new Version("1.0");
        expect(version).toBeInstanceOf(Version);
        expect(version).toBeInstanceOf(AstNode);
        expect(version.val).toBe("1.0");
    });

    it("builds a target node with and without params", () => {
        const params = [new Int(1)];
        const withParams = new Target("fock", params);
        expect(withParams).toBeInstanceOf(Target);
        expect(withParams.val).toBe("fock");
        expect(withParams.params).toBe(params);
        const bare = new Target("fock");
        expect(bare.params).toBeUndefined();
    });

    it("builds measure and operator application nodes", () => {
        const registers = [new Register("q", 0), new Int(1)];
        const params = [new Float(0.5)];
        const measure = new Measure("MeasureFock", registers, params);
        expect(measure).toBeInstanceOf(Measure);
        expect(measure).toBeInstanceOf(AstNode);
        expect(measure.name).toBe("MeasureFock");
        expect(measure.registers).toBe(registers);
        expect(measure.params).toBe(params);
        const apply = new ApplyOperator("Dgate", registers, params);
        expect(apply).toBeInstanceOf(ApplyOperator);
        expect(apply).toBeInstanceOf(AstNode);
        expect(apply.name).toBe("Dgate");
        expect(apply.registers).toBe(registers);
        expect(apply.params).toBe(params);
    });

    it("builds scalar parameter nodes", () => {
        const flt = new Float(1.5, "x");
        expect(flt).toBeInstanceOf(Float);
        expect(flt).toBeInstanceOf(Parameter);
        expect(flt.val).toBe(1.5);
        expect(flt.name).toBe("x");
        const str = new Str("hello", "s");
        expect(str).toBeInstanceOf(Str);
        expect(str).toBeInstanceOf(Parameter);
        expect(str.val).toBe("hello");
        expect(str.name).toBe("s");
        const complex = new Complex(1, 2);
        const comp = new Comp(complex, "c");
        expect(comp).toBeInstanceOf(Comp);
        expect(comp).toBeInstanceOf(Parameter);
        expect(comp.val).toBe(complex);
        expect(comp.name).toBe("c");
        const bool = new Bool(true, "b");
        expect(bool).toBeInstanceOf(Bool);
        expect(bool).toBeInstanceOf(Parameter);
        expect(bool.val).toBe(true);
        expect(bool.name).toBe("b");
        const int = new Int(3, "n");
        expect(int).toBeInstanceOf(Int);
        expect(int).toBeInstanceOf(Parameter);
        expect(int.val).toBe(3);
        expect(int.name).toBe("n");
        const variable = new Variable("theta");
        expect(variable).toBeInstanceOf(Variable);
        expect(variable).toBeInstanceOf(Parameter);
        expect(variable.val).toBe("theta");
    });

    it("builds operator and constant parameter nodes", () => {
        const classes = [Pi, Minus, Plus, Times, Equals, Divide, Power];
        for (const cls of classes) {
            const node = new cls();
            expect(node).toBeInstanceOf(cls);
            expect(node).toBeInstanceOf(Parameter);
            expect(node).toBeInstanceOf(AstNode);
        }
    });

    it("builds an expression node holding its elements", () => {
        const elements = [new Int(1), new Plus(), new Int(2)];
        const node = new Expression(elements);
        expect(node).toBeInstanceOf(Expression);
        expect(node).toBeInstanceOf(Parameter);
        expect(node.elements).toBe(elements);
    });

    it("builds every nested math function node around its parameter", () => {
        const classes = [
            Tan, Cos, Sin, Tanh, Cosh, Sinh, ArcTan, ArcCos, ArcSin,
            ArcTanh, ArcCosh, ArcSinh, Exp, Log, Sqrt
        ];
        for (const cls of classes) {
            const inner = new Float(0.25);
            const node = new cls(inner);
            expect(node).toBeInstanceOf(cls);
            expect(node).toBeInstanceOf(Parameter);
            expect(node.param).toBe(inner);
        }
    });
});
