import { createManagerSchema } from "./createManagerSchema.js";

export const loginManagerSchema = createManagerSchema.pick({
  email: true,
  password: true,
});