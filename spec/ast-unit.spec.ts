import "jasmine";
import {
    AstNode, Id, Device, Include, Operator, Arr, Register, Int
} from "../src/ast";

describe("AST node construction", () => {
    it("builds an identifier node", () => {
        const node = new Id("alpha");
        expect(node).toBeInstanceOf(AstNode);
        expect(node.id).toBe("alpha");
    });

    it("builds a device node", () => {
        const node = new Device("gaussian");
        expect(node).toBeInstanceOf(AstNode);
        expect(node.val).toBe("gaussian");
    });

    it("builds an include node", () => {
        const node = new Include("commonops");
        expect(node).toBeInstanceOf(AstNode);
        expect(node.val).toBe("commonops");
    });

    it("builds an operator node with registers, params and body", () => {
        const registers = [new Register("q", 0)];
        const node = new Operator("Custom", registers, ["theta"], []);
        expect(node).toBeInstanceOf(AstNode);
        expect(node.name).toBe("Custom");
        expect(node.registers).toBe(registers);
        expect(node.params).toEqual(["theta"]);
        expect(node.nodes).toEqual([]);
    });

    it("builds an array node with size and values", () => {
        const size = [new Int(2)];
        const vals = [new Int(1), new Int(2)];
        const node = new Arr("A", vals, size, "Int");
        expect(node).toBeInstanceOf(AstNode);
        expect(node.name).toBe("A");
        expect(node.vals).toBe(vals);
        expect(node.size).toBe(size);
        expect(node.type).toBe("Int");
    });

    it("builds a register node with an index", () => {
        const node = new Register("q", 3);
        expect(node).toBeInstanceOf(AstNode);
        expect(node.id).toBe("q");
        expect(node.index).toBe(3);
    });
});
