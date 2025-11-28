const { z } = require("zod");
const { fromZodError } = require("zod-validation-error");

const schema = z.object({
  name: z.string(),
});

function validate(input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw fromZodError(result.error);
  }
  return result.data;
}

module.exports = { validate, schema };
