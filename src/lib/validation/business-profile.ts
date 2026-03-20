import { z } from "zod";

export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(2, "Add your business name."),
  contactName: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .email("Enter a valid email.")
    .or(z.literal(""))
    .optional(),
  address: z.string().trim().optional(),
  defaultCurrency: z.enum(["NGN", "USD", "GBP", "EUR"]),
  logoDataUrl: z.string().optional().nullable(),
});

export type BusinessProfileFormValues = z.infer<typeof businessProfileSchema>;
