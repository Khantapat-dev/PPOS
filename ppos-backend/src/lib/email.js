import { z } from "zod";

// E-mail is a merchant-scoped sign-in identifier, not a verified mailbox.
export const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .max(254)
  .email();
