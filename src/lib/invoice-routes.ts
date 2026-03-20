import type { InvoiceRecord, InvoiceStepId } from "@/lib/types";

export function getInvoiceStepHref(invoiceId: string, step: InvoiceStepId) {
  return `/invoices/${invoiceId}/${step}`;
}

export function getResumeStep(invoice: InvoiceRecord): InvoiceStepId {
  if (!invoice.customer.name.trim()) {
    return "customer";
  }

  if (invoice.lastCompletedStep === "pricing" || invoice.lastCompletedStep === "preview") {
    return "preview";
  }

  if (invoice.lastCompletedStep === "items") {
    return "pricing";
  }

  if (invoice.lastCompletedStep === "customer") {
    return "items";
  }

  if (!invoice.items.length || invoice.items.some((item) => !item.description.trim())) {
    return "items";
  }

  return "pricing";
}

export function getResumeStepHref(invoice: InvoiceRecord) {
  return getInvoiceStepHref(invoice.id, getResumeStep(invoice));
}
