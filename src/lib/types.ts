export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR";

export type TemplateId = "classic";

export type InvoiceStatus = "draft" | "finalized";

export type InvoiceStepId = "customer" | "items" | "pricing" | "preview";

export interface AssetRecord {
  id: string;
  kind: "logo";
  dataUrl: string;
  mimeType: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessProfile {
  id: string;
  businessName: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  defaultCurrency: CurrencyCode;
  logoAssetId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoicePricing {
  discount: number;
  taxRate: number;
  notes?: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discount: number;
  tax: number;
  grandTotal: number;
  itemCount: number;
}

export interface InvoiceRecord {
  id: string;
  businessId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  templateId: TemplateId;
  customer: CustomerProfile;
  items: InvoiceItem[];
  pricing: InvoicePricing;
  currency: CurrencyCode;
  totals: InvoiceTotals;
  lastCompletedStep?: InvoiceStepId;
  createdAt: string;
  updatedAt: string;
  finalizedAt?: string;
}

export interface InvoiceBundle {
  businessProfile: BusinessProfile;
  invoice: InvoiceRecord;
  logoAsset?: AssetRecord;
}

export interface BusinessProfileDraft {
  businessName: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  defaultCurrency: CurrencyCode;
  logoDataUrl?: string | null;
}

export type InvoiceDraftUpdate = Partial<
  Pick<
    InvoiceRecord,
    "currency" | "customer" | "items" | "pricing" | "templateId" | "status" | "lastCompletedStep"
  >
>;
