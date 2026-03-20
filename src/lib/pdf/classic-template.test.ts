import { describe, expect, it } from "vitest";
import { buildClassicInvoiceModel } from "@/lib/pdf/classic-template";
import { buildBusinessProfile, buildInvoiceRecord } from "@/lib/test/builders";

describe("classic invoice template", () => {
  it("builds a formatted PDF view model", () => {
    const model = buildClassicInvoiceModel(buildInvoiceRecord(), buildBusinessProfile());

    expect(model.businessName).toBe("Mama Tega Stores");
    expect(model.customerName).toBe("Ada Textiles");
    expect(model.rows[0]).toEqual({
      description: "Ankara fabric",
      quantity: "2",
      unitPrice: "₦15,000.00",
      total: "₦30,000.00",
    });
    expect(model.totals.grandTotal).toBe("₦31,175.00");
  });
});
