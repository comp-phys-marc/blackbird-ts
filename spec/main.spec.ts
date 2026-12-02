import "jasmine";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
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

    it("parse reads a Blackbird file from disk", () => {
        const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "bb-")), "prog.xbb");
        fs.writeFileSync(file, "name FromFile\n");
        try {
            const ast = main.parse(file);
            expect(ast.length).toBe(1);
            expect(ast[0]).toBeInstanceOf(Name);
            expect((ast[0] as Name).val).toBe("FromFile");
        } finally {
            fs.unlinkSync(file);
        }
    });
});
