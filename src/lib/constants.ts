import type { CurrencyCode, InvoiceStepId } from "@/lib/types";

export const BUSINESS_PROFILE_ID = "business-profile";
export const DEFAULT_CURRENCY: CurrencyCode = "NGN";
export const DEFAULT_TEMPLATE_ID = "classic";

export const CURRENCY_OPTIONS: Array<{
  code: CurrencyCode;
  label: string;
  symbol: string;
}> = [
  { code: "NGN", label: "Nigerian Naira", symbol: "₦" },
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "GBP", label: "British Pound", symbol: "£" },
  { code: "EUR", label: "Euro", symbol: "€" },
];

export const INVOICE_STEPS: Array<{
  id: InvoiceStepId;
  label: string;
  shortLabel: string;
  helper: string;
}> = [
  {
    id: "customer",
    label: "Customer",
    shortLabel: "Who",
    helper: "Who is paying you?",
  },
  {
    id: "items",
    label: "Items",
    shortLabel: "What",
    helper: "What did you sell?",
  },
  {
    id: "pricing",
    label: "Price",
    shortLabel: "How much",
    helper: "How much does each item cost?",
  },
  {
    id: "preview",
    label: "Share",
    shortLabel: "Send",
    helper: "Download or share the invoice.",
  },
];
