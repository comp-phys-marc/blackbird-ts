import "jasmine";
import Lexer from "../src/lexer";
import { Token } from "../src/token";

describe("lexer input without a trailing newline", () => {
    it("lexes a trailing identifier", () => {
        expect(new Lexer("name Foo", 0).lex()).toEqual([[Token.Name, "Foo"]]);
    });

    it("lexes a trailing comment", () => {
        expect(new Lexer("# done", 0).lex()).toEqual([[Token.Comment, " done"]]);
    });
});
