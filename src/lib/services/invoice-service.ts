import { DEFAULT_CURRENCY, DEFAULT_TEMPLATE_ID } from "@/lib/constants";
import { formatCurrency } from "@/lib/currency";
import { getResumeStepHref } from "@/lib/invoice-routes";
import { getInvoiceTemplate } from "@/lib/pdf/template-registry";
import { assetStore } from "@/lib/repositories/asset-store";
import { businessProfileStore } from "@/lib/repositories/business-profile-store";
import { invoiceStore } from "@/lib/repositories/invoice-store";
import { syncGateway } from "@/lib/repositories/sync-gateway";
import type {
  InvoiceBundle,
  InvoiceDraftUpdate,
  InvoiceItem,
  InvoicePricing,
  InvoiceRecord,
  TemplateId,
} from "@/lib/types";
import {
  buildWhatsappShareUrl,
  createInvoiceNumber,
  downloadBlob,
  makePdfFileName,
  openPendingWindow,
  roundMoney,
  shouldOpenPdfInWindow,
} from "@/lib/utils";

function createDefaultItem(): InvoiceItem {
  return {
    id: crypto.randomUUID(),
    description: "",
    quantity: 1,
    unitPrice: 0,
  };
}

function normalizeItems(items: InvoiceItem[]) {
  return items.map((item) => ({
    id: item.id || crypto.randomUUID(),
    description: item.description.trim(),
    quantity: Number.isFinite(item.quantity) ? item.quantity : 1,
    unitPrice: Number.isFinite(item.unitPrice) ? item.unitPrice : 0,
  }));
}

function normalizePricing(pricing?: Partial<InvoicePricing>): InvoicePricing {
  return {
    discount: pricing?.discount ?? 0,
    taxRate: pricing?.taxRate ?? 0,
    notes: pricing?.notes?.trim() || undefined,
  };
}

function normalizeOptionalString(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function mergeCustomer(
  current: InvoiceRecord["customer"],
  patch: InvoiceDraftUpdate["customer"],
) {
  if (!patch) {
    return current;
  }

  return {
    name: patch.name?.trim() ?? current.name,
    phone: "phone" in patch ? normalizeOptionalString(patch.phone) : current.phone,
    email: "email" in patch ? normalizeOptionalString(patch.email) : current.email,
    address: "address" in patch ? normalizeOptionalString(patch.address) : current.address,
  };
}

function createPdfBlob(pdfBytes: Uint8Array) {
  const buffer = pdfBytes.buffer as ArrayBuffer;
  const sliced = buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.byteLength);
  return new Blob([sliced], { type: "application/pdf" });
}

export function calculateInvoiceTotals(invoice: Pick<InvoiceRecord, "items" | "pricing">) {
  const subtotal = roundMoney(
    invoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  );
  const discount = roundMoney(Math.min(invoice.pricing.discount, subtotal));
  const taxableAmount = Math.max(subtotal - discount, 0);
  const tax = roundMoney(taxableAmount * (invoice.pricing.taxRate / 100));

  return {
    subtotal,
    discount,
    tax,
    grandTotal: roundMoney(taxableAmount + tax),
    itemCount: invoice.items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export async function createInvoiceDraft(
  input?: Partial<Pick<InvoiceRecord, "currency" | "customer" | "items" | "pricing">>,
) {
  const businessProfile = await businessProfileStore.get();

  if (!businessProfile) {
    throw new Error("Business profile is required before creating an invoice.");
  }

  const now = new Date().toISOString();
  const items = normalizeItems(input?.items ?? [createDefaultItem()]);
  const pricing = normalizePricing(input?.pricing);

  const draft: InvoiceRecord = {
    id: crypto.randomUUID(),
    businessId: businessProfile.id,
    invoiceNumber: createInvoiceNumber(),
    status: "draft",
    templateId: DEFAULT_TEMPLATE_ID,
    customer: {
      name: input?.customer?.name?.trim() ?? "",
      phone: input?.customer?.phone?.trim() || undefined,
      email: input?.customer?.email?.trim() || undefined,
      address: input?.customer?.address?.trim() || undefined,
    },
    items,
    pricing,
    currency: input?.currency ?? businessProfile.defaultCurrency ?? DEFAULT_CURRENCY,
    totals: calculateInvoiceTotals({ items, pricing }),
    createdAt: now,
    updatedAt: now,
  };

  await invoiceStore.save(draft);
  await syncGateway.queueInvoiceSync(draft);

  return draft;
}

export async function updateInvoiceDraft(id: string, patch: InvoiceDraftUpdate) {
  const existing = await invoiceStore.getById(id);

  if (!existing) {
    throw new Error("Invoice draft was not found.");
  }

  const items = patch.items ? normalizeItems(patch.items) : existing.items;
  const pricing = normalizePricing({ ...existing.pricing, ...patch.pricing });

  const updated: InvoiceRecord = {
    ...existing,
    currency: patch.currency ?? existing.currency,
    templateId: patch.templateId ?? existing.templateId,
    status: patch.status ?? existing.status,
    customer: mergeCustomer(existing.customer, patch.customer),
    items,
    pricing,
    totals: calculateInvoiceTotals({ items, pricing }),
    lastCompletedStep: patch.lastCompletedStep ?? existing.lastCompletedStep,
    updatedAt: new Date().toISOString(),
  };

  await invoiceStore.save(updated);
  await syncGateway.queueInvoiceSync(updated);

  return updated;
}

export async function finalizeInvoice(id: string) {
  const existing = await invoiceStore.getById(id);

  if (!existing) {
    throw new Error("Invoice draft was not found.");
  }

  const finalized: InvoiceRecord = {
    ...existing,
    status: "finalized",
    lastCompletedStep: "preview",
    finalizedAt: existing.finalizedAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await invoiceStore.save(finalized);
  await syncGateway.queueInvoiceSync(finalized);

  return finalized;
}

export async function loadInvoiceBundle(invoiceId: string): Promise<InvoiceBundle> {
  const [businessProfile, invoice] = await Promise.all([
    businessProfileStore.get(),
    invoiceStore.getById(invoiceId),
  ]);

  if (!businessProfile) {
    throw new Error("Business profile is missing.");
  }

  if (!invoice) {
    throw new Error("Invoice draft was not found.");
  }

  const logoAsset = businessProfile.logoAssetId
    ? await assetStore.getById(businessProfile.logoAssetId)
    : undefined;

  return {
    businessProfile,
    invoice,
    logoAsset,
  };
}

export async function generateInvoicePdf(id: string, templateId: TemplateId = DEFAULT_TEMPLATE_ID) {
  const bundle = await loadInvoiceBundle(id);
  const template = getInvoiceTemplate(templateId);
  return template.renderPdf({
    invoice: bundle.invoice,
    business: bundle.businessProfile,
    logo: bundle.logoAsset,
  });
}

export async function shareInvoice(id: string) {
  const pendingWindow = shouldOpenPdfInWindow() ? openPendingWindow() : null;
  try {
    const finalized = await finalizeInvoice(id);
    const bundle = await loadInvoiceBundle(id);
    const pdfBytes = await generateInvoicePdf(id, bundle.invoice.templateId);
    const blob = createPdfBlob(pdfBytes);
    const fileName = makePdfFileName(finalized.invoiceNumber);
    const file = new File([blob], fileName, { type: "application/pdf" });
    const message = `${bundle.businessProfile.businessName} invoice ${finalized.invoiceNumber} for ${formatCurrency(finalized.totals.grandTotal, finalized.currency)}.`;

    if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
      pendingWindow?.close();
      await navigator.share({
        title: finalized.invoiceNumber,
        text: message,
        files: [file],
      });

      return { method: "native" as const };
    }

    const fallbackMethod = await downloadBlob(blob, fileName, { pendingWindow });

    if (fallbackMethod === "download" && typeof window !== "undefined") {
      window.open(buildWhatsappShareUrl(message), "_blank", "noopener,noreferrer");
    }

    return {
      method: fallbackMethod,
      resumeHref: getResumeStepHref(finalized),
    };
  } catch (error) {
    pendingWindow?.close();
    throw error;
  }
}
