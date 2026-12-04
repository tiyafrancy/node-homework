const { userSchema } = require("../validation/userSchema");
const { taskSchema, patchTaskSchema } = require("../validation/taskSchema");

describe("user object validtion tests", () => {
    
    it("1. doesn't permit a trivial password", () => {
        const { error } = userSchema.validate(
            { name: "Bob", email: "bob@sample.com", password: "password" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "password"),
        ).toBeDefined();
    });

    it("2. require that an email be specified", () => {
        const { error } = userSchema.validate(
            { name: "Bob", password: "validPassword#1" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "email"),
        ).toBeDefined();
    });

    it("3. does not accept an invalid email", () => {
        const { error } = userSchema.validate(
            { name: "Bob", email: "invalidemail", password: "validPassword#1" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "email"),
        ).toBeDefined();
    });

    it("4. requires a password", () => {
        const { error } = userSchema.validate(
            { name: "Bob", email: "bob@sample.com" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "password"),
        ).toBeDefined();
    });

    it("5. require name", () => {
        const { error } = userSchema.validate(
            { email: "bob@sample.com", password: "validPassword#1" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "name"),
        ).toBeDefined();
    });

    it("6. name must be valid(3 to 30 characters)", () => {
        const { error } = userSchema.validate(
            { name: "Bo", email: "bob@sample.com", password: "validPassword#1" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "name"),
        ).toBeDefined();
    });

    it("7. if validation is performed on a valid user object, error comes back falsy", () => {
        const  { error } = userSchema.validate(
            { name: "Bob", email: "bob@sample.com", password: "validPassword#1" },
            { abortEarly: false },
        );
        expect(error).toBeFalsy();
    });

});

describe("task object validation tests", () => {

    it("8. requires a title", () => {
        const { error } = taskSchema.validate(
            { description: "missing title example" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "title"),
        ).toBeDefined();
    });

    it("9. If an isCompleted value is specified, it must be valid.", () => {
        const { error } = taskSchema.validate(
            { title: "Title", isCompleted: "notBoolean" },
            { abortEarly: false },
        );
        expect(
            error.details.find((detail) => detail.context.key == "isCompleted"),
        ).toBeDefined();
    });

    it("10a. If an isCompleted value is not specified but the rest of the object is valid, a default of false is provided by validation.", () => {
        const  { value, error } = taskSchema.validate(
            { title: "no isCompleted" },
            { abortEarly: false },
        );
        expect(error).toBeFalsy();
    });

    it("10b. If an isCompleted value is not specified, a default of false is provided by validation.", () => {
        const  { value } = taskSchema.validate(
            { title: "no isCompleted" },
            { abortEarly: false },
        );
        expect(value.isCompleted).toBe(false);
    });

    it("11a. If isCompleted in the provided object has the value true, it remains true after validation.", () => {
        const { value, error } = taskSchema.validate(
            { title: "Title", isCompleted: true },
        );
        expect(error).toBeFalsy();
    });

    it("11b. If isCompleted has the value true, it remains true after validation.", () => {
        const { value } = taskSchema.validate(
            { title: "Title", isCompleted: true },
        );
        expect(value.isCompleted).toBe(true);
    });

});

describe("patch task object validation tests", () => {

    it("12. The patchTaskSchema does not require a title.", () => {
        const { error } = patchTaskSchema.validate(
            { isCompleted: true },
            { abortEarly: false },
        );
        expect(error).toBeFalsy();
    });

    it("13a. If no value is provided for isCompleted this remains undefined in the returned value.", () => {
        const { error } = patchTaskSchema.validate(
            { priority: "high" },
            { abortEarly: false },
        );
        expect(error).toBeFalsy();
    });

    it("13b. If no value is provided for isCompleted, this remains undefined in the returned value.", () => {
        const { value } = patchTaskSchema.validate(
            { priority: "high" },
            { abortEarly: false },
        );
        expect(value.isCompleted).toBeUndefined();
    });


});