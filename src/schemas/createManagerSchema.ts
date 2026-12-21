import * as z from "zod";

export const createManagerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  password: z.string().min(15).max(128),
});