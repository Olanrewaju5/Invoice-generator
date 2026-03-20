import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { businessProfileStore } from "@/lib/repositories/business-profile-store";
import {
  calculateInvoiceTotals,
  createInvoiceDraft,
  finalizeInvoice,
  updateInvoiceDraft,
} from "@/lib/services/invoice-service";

describe("invoice-service", () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });

  it("calculates totals using item prices, discount, and tax", () => {
    const totals = calculateInvoiceTotals({
      items: [
        { id: "item-1", description: "Soap", quantity: 2, unitPrice: 5000 },
        { id: "item-2", description: "Rice", quantity: 1, unitPrice: 12000 },
      ],
      pricing: {
        discount: 2000,
        taxRate: 10,
      },
    });

    expect(totals).toEqual({
      subtotal: 22000,
      discount: 2000,
      tax: 2000,
      grandTotal: 22000,
      itemCount: 3,
    });
  });

  it("creates a draft using the saved business profile defaults", async () => {
    await businessProfileStore.save({
      businessName: "Simple Shop",
      defaultCurrency: "USD",
    });

    const draft = await createInvoiceDraft();

    expect(draft.businessId).toBe("business-profile");
    expect(draft.currency).toBe("USD");
    expect(draft.items).toHaveLength(1);
    expect(draft.status).toBe("draft");
  });

  it("updates a draft and recalculates totals", async () => {
    await businessProfileStore.save({
      businessName: "Simple Shop",
      defaultCurrency: "NGN",
    });

    const draft = await createInvoiceDraft();
    const updated = await updateInvoiceDraft(draft.id, {
      customer: { name: "Ada Textiles" },
      items: [
        { id: "1", description: "Fabric", quantity: 3, unitPrice: 4000 },
        { id: "2", description: "Thread", quantity: 1, unitPrice: 1000 },
      ],
      pricing: {
        discount: 500,
        taxRate: 5,
      },
      lastCompletedStep: "pricing",
    });

    expect(updated.customer.name).toBe("Ada Textiles");
    expect(updated.lastCompletedStep).toBe("pricing");
    expect(updated.totals.grandTotal).toBe(13125);
  });

  it("finalizes an invoice", async () => {
    await businessProfileStore.save({
      businessName: "Simple Shop",
      defaultCurrency: "NGN",
    });

    const draft = await createInvoiceDraft();
    const finalized = await finalizeInvoice(draft.id);

    expect(finalized.status).toBe("finalized");
    expect(finalized.lastCompletedStep).toBe("preview");
    expect(finalized.finalizedAt).toBeTruthy();
  });
});
