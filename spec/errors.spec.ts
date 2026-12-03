import "jasmine";
import {
    BadArgumentError, BadMeasurementError, BadParameterError, BadRegisterError,
    BadOperatorError, BadArrayError, BadShapeError, BadTypeError, BadIntError,
    BadFloatError, BadBoolError, BadStrError, BadComplexError
} from "../src/errors";

describe("Error classes", () => {
    const classes: [string, any][] = [
        ["BadArgumentError", BadArgumentError],
        ["BadMeasurementError", BadMeasurementError],
        ["BadParameterError", BadParameterError],
        ["BadRegisterError", BadRegisterError],
        ["BadOperatorError", BadOperatorError],
        ["BadArrayError", BadArrayError],
        ["BadShapeError", BadShapeError],
        ["BadTypeError", BadTypeError],
        ["BadIntError", BadIntError],
        ["BadFloatError", BadFloatError],
        ["BadBoolError", BadBoolError],
        ["BadStrError", BadStrError],
        ["BadComplexError", BadComplexError]
    ];
    classes.forEach(([label, cls]) => {
        it(`${label} is an Error carrying its name and message`, () => {
            const err = new cls("details here");
            expect(err).toBeInstanceOf(Error);
            expect(err).toBeInstanceOf(cls);
            expect(err.name).toBe(label);
            expect(err.message).toBe("details here");
        });

        it(`${label} works without a message`, () => {
            const err = new cls();
            expect(err).toBeInstanceOf(Error);
            expect(err.name).toBe(label);
            expect(err.message).toBe("");
        });
    });
});
