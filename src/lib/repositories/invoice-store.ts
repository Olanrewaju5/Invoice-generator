import { db } from "@/lib/db";
import type { InvoiceRecord } from "@/lib/types";

class InvoiceStore {
  async getById(id: string) {
    return db.invoices.get(id);
  }

  async save(invoice: InvoiceRecord) {
    await db.invoices.put(invoice);
    return invoice;
  }

  async getLatestDraft() {
    const drafts = await db.invoices.where("status").equals("draft").toArray();
    return drafts.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))[0];
  }
}

export const invoiceStore = new InvoiceStore();
