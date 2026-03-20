import { renderClassicInvoicePdf } from "@/lib/pdf/classic-template";
import type { AssetRecord, BusinessProfile, InvoiceRecord, TemplateId } from "@/lib/types";

type TemplateRenderer = (input: {
  invoice: InvoiceRecord;
  business: BusinessProfile;
  logo?: AssetRecord;
}) => Promise<Uint8Array>;

export const templateRegistry: Record<
  TemplateId,
  {
    id: TemplateId;
    name: string;
    renderPdf: TemplateRenderer;
  }
> = {
  classic: {
    id: "classic",
    name: "Classic",
    renderPdf: renderClassicInvoicePdf,
  },
};

export function getInvoiceTemplate(templateId: TemplateId) {
  return templateRegistry[templateId];
}
