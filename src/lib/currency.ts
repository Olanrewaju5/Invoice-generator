import { CURRENCY_OPTIONS, DEFAULT_CURRENCY } from "@/lib/constants";
import type { CurrencyCode } from "@/lib/types";

const FALLBACK_LOCALE = {
  NGN: "en-NG",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
} satisfies Record<CurrencyCode, string>;

export function getCurrencyMeta(code: CurrencyCode = DEFAULT_CURRENCY) {
  return (
    CURRENCY_OPTIONS.find((option) => option.code === code) ?? CURRENCY_OPTIONS[0]
  );
}

export function formatCurrency(value: number, currency: CurrencyCode = DEFAULT_CURRENCY) {
  return new Intl.NumberFormat(FALLBACK_LOCALE[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
