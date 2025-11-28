const { validate } = require("@repro/config");

const result = validate({ name: "test" });
console.log("Validation passed:", result);
