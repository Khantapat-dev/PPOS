import { z } from "zod";
import { HttpError } from "./http.js";

export const id = z.uuid();
export const text = (max = 150) => z.string().trim().min(1).max(max);
export const optionalText = (max = 150) => z.string().trim().max(max).nullable().optional();
export const integer = (max = 1_000_000) => z.number().int().min(0).max(max);
export const amount = z.number().finite().min(0).max(20_000_000).refine(value => Math.abs(value * 100 - Math.round(value * 100)) < 0.00001, "Maximum 2 decimal places");
export const toCents = value => Math.round(value * 100);
export const fromCents = value => value / 100;
export function checkedMoney(value) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 2_000_000_000) throw new HttpError(400, "Invalid order amount");
  return value;
}
export const pagination = {
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
};
export const boolQuery = z.enum(["true", "false"]).transform(v => v === "true");
export const emptyToNull = value => value || null;
