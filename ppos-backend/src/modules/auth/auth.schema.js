
import { z } from "zod";
import { emailSchema } from "../../lib/email.js";

export const merchantLoginSchema = z.object({
  code: z.string().trim().min(1, "Merchant code is required").max(50),
  password: z.string().min(1, "Password is required").refine(value => Buffer.byteLength(value, "utf8") <= 72, "Password must not exceed 72 bytes"),
});

export const userLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").refine(value => Buffer.byteLength(value, "utf8") <= 72, "Password must not exceed 72 bytes"),
});
