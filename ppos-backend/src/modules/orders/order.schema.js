import { z } from "zod";
import { amount, id, pagination, optionalText } from "../../lib/validation.js";

const customer = z
  .object({ name: optionalText(150), phone: optionalText(30) })
  .strict()
  .nullable()
  .optional();
const items = z
  .array(
    z
      .object({
        productId: id,
        quantity: z.number().int().min(1).max(1000000),
        expectedUnitPrice: amount.optional(),
      })
      .strict(),
  )
  .min(1)
  .max(200);
const orderFields = {
  items,
  discount: amount.default(0),
  note: z.string().trim().max(2000).default(""),
  customer,
  requestId: id.optional(),
};
export const createOrderSchema = z.object(orderFields).strict();
const paymentFields = {
  method: z.enum(["CASH", "QR"]),
  receivedAmount: amount.optional(),
};
export const paymentSchema = z
  .union([
    z.object({ orderId: id, ...paymentFields }).strict(),
    z.object({ ...orderFields, ...paymentFields, requestId: id }).strict(),
  ])
  .refine(
    (body) => body.method !== "CASH" || body.receivedAmount !== undefined,
    "Cash received amount is required",
  );

export const dateKey = z.iso.date();
export const orderQuery = z
  .object({
    ...pagination,
    status: z.enum(["PENDING", "PAID", "CANCELLED"]).optional(),
    search: z.string().trim().max(150).optional(),
    startDate: dateKey.optional(),
    endDate: dateKey.optional(),
  })
  .refine(
    (q) => !q.startDate || !q.endDate || q.startDate <= q.endDate,
    "Invalid date range",
  );
