import type { BusinessProfile, InvoiceRecord } from "@/lib/types";

export function buildBusinessProfile(overrides: Partial<BusinessProfile> = {}): BusinessProfile {
  const now = new Date("2026-03-20T10:00:00.000Z").toISOString();

  return {
    id: "business-profile",
    businessName: "Mama Tega Stores",
    contactName: "Tega",
    phone: "+234 801 234 5678",
    email: "hello@mamatega.com",
    address: "12 Market Road, Lagos",
    defaultCurrency: "NGN",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function buildInvoiceRecord(overrides: Partial<InvoiceRecord> = {}): InvoiceRecord {
  const now = new Date("2026-03-20T10:05:00.000Z").toISOString();

  return {
    id: "invoice-1",
    businessId: "business-profile",
    invoiceNumber: "INV-20260320-0001",
    status: "draft",
    templateId: "classic",
    customer: {
      name: "Ada Textiles",
      phone: "+234 810 000 0000",
      email: "ada@example.com",
      address: "22 Broad Street",
    },
    items: [
      {
        id: "item-1",
        description: "Ankara fabric",
        quantity: 2,
        unitPrice: 15000,
      },
    ],
    pricing: {
      discount: 1000,
      taxRate: 7.5,
      notes: "Thank you for your business.",
    },
    currency: "NGN",
    totals: {
      subtotal: 30000,
      discount: 1000,
      tax: 2175,
      grandTotal: 31175,
      itemCount: 2,
    },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}
