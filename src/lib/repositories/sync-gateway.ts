import type { BusinessProfile, InvoiceRecord } from "@/lib/types";

class SyncGateway {
  async queueBusinessSync(profile: BusinessProfile) {
    void profile;
  }

  async queueInvoiceSync(invoice: InvoiceRecord) {
    void invoice;
  }

  async flush() {}
}

export const syncGateway = new SyncGateway();
