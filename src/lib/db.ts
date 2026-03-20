import Dexie, { type EntityTable } from "dexie";
import type { AssetRecord, BusinessProfile, InvoiceRecord } from "@/lib/types";

class SimpleInvoiceDb extends Dexie {
  businessProfiles!: EntityTable<BusinessProfile, "id">;
  invoices!: EntityTable<InvoiceRecord, "id">;
  assets!: EntityTable<AssetRecord, "id">;

  constructor() {
    super("simpleinvoice-db");
    this.version(1).stores({
      businessProfiles: "&id, updatedAt",
      invoices: "&id, status, updatedAt",
      assets: "&id, kind, updatedAt",
    });
  }
}

const globalForDb = globalThis as typeof globalThis & {
  simpleInvoiceDb?: SimpleInvoiceDb;
};

export const db = globalForDb.simpleInvoiceDb ?? new SimpleInvoiceDb();

if (!globalForDb.simpleInvoiceDb) {
  globalForDb.simpleInvoiceDb = db;
}
