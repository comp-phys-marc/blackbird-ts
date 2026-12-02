import "jasmine";
const main = require("../src/main");
import { Name, Version } from "../src/ast";

describe("main entry points", () => {
    it("parseString returns the AST for a source string", () => {
        const ast = main.parseString("name Foo\nversion 1.0\n");
        expect(ast.length).toBe(2);
        expect(ast[0]).toBeInstanceOf(Name);
        expect(ast[1]).toBeInstanceOf(Version);
        expect((ast[0] as Name).val).toBe("Foo");
        expect((ast[1] as Version).val).toBe("1.0");
    });

});
