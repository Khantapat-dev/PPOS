import { z } from "zod";
import {
  amount,
  boolQuery,
  id,
  integer,
  optionalText,
  pagination,
  text,
} from "../../lib/validation.js";

export const categorySchema = z.object({ name: text(100) }).strict();

const productFields = {
  name: text(),

  categoryId: id,

  description: z.string().trim().max(3000),

  price: amount,

  sku: optionalText(100),

  barcode: optionalText(100),

  image: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (value) =>
        !value || /^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value),
      "Use an HTTP(S) or local image URL",
    ),

  isActive: z.boolean(),
};

export const createProductSchema = z
  .object({
    ...productFields,

    description: productFields.description.default(""),
    image: productFields.image.default(""),
    isActive: productFields.isActive.default(true),
    stock: integer().default(0),
  })
  .strict();

export const updateProductSchema = z
  .object(productFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, "No changes");
export const productsQuery = z.object({
  ...pagination,
  search: z.string().trim().max(150).optional(),
  categoryId: id.optional(),
  includeInactive: boolQuery.default(false),
});
export const adjustmentSchema = z
  .object({
    productId: id,
    type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
    quantity: integer(),
    reason: text(500),
  })
  .strict();
export const movementsQuery = z.object({
  ...pagination,
  productId: id.optional(),
});
