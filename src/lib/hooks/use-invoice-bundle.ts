"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { loadInvoiceBundle } from "@/lib/services/invoice-service";

export function useInvoiceBundle(invoiceId: string) {
  return useLiveQuery(async () => {
    try {
      const bundle = await loadInvoiceBundle(invoiceId);
      return {
        bundle,
        error: undefined,
      };
    } catch (error) {
      return {
        bundle: undefined,
        error: error instanceof Error ? error.message : "Could not load invoice.",
      };
    }
  }, [invoiceId]);
}
