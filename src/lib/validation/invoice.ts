import { z } from "zod";

export const customerStepSchema = z.object({
  name: z.string().trim().min(2, "Add customer name."),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .or(z.literal(""))
    .optional(),
  address: z.string().trim().optional(),
});

export const invoiceItemSchema = z.object({
  id: z.string().min(1),
  description: z.string().trim().min(1, "Add an item name."),
  quantity: z.number().min(1, "Use at least 1."),
  unitPrice: z.number().min(0, "Price cannot be negative."),
});

export const itemsStepSchema = z.object({
  items: z.array(invoiceItemSchema).min(1, "Add at least one item."),
});

export const pricingStepSchema = z.object({
  currency: z.enum(["NGN", "USD", "GBP", "EUR"]),
  items: z.array(invoiceItemSchema).min(1),
  pricing: z.object({
    discount: z.number().min(0, "Discount cannot be negative."),
    taxRate: z.number().min(0).max(100, "Tax cannot be above 100%."),
    notes: z.string().trim().optional(),
  }),
});

export type CustomerFormValues = z.infer<typeof customerStepSchema>;
export type ItemsFormValues = z.infer<typeof itemsStepSchema>;
export type PricingFormValues = z.infer<typeof pricingStepSchema>;
