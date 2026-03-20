import { BUSINESS_PROFILE_ID } from "@/lib/constants";
import { db } from "@/lib/db";
import { assetStore } from "@/lib/repositories/asset-store";
import type { BusinessProfile, BusinessProfileDraft } from "@/lib/types";

class BusinessProfileStore {
  async get() {
    return db.businessProfiles.get(BUSINESS_PROFILE_ID);
  }

  async save(input: BusinessProfileDraft) {
    const now = new Date().toISOString();
    const existing = await this.get();
    let logoAssetId = existing?.logoAssetId;

    if (input.logoDataUrl === null) {
      logoAssetId = undefined;
    } else if (input.logoDataUrl) {
      const asset = await assetStore.saveLogo(input.logoDataUrl);
      logoAssetId = asset.id;
    }

    const profile: BusinessProfile = {
      id: BUSINESS_PROFILE_ID,
      businessName: input.businessName.trim(),
      contactName: input.contactName?.trim() || undefined,
      phone: input.phone?.trim() || undefined,
      email: input.email?.trim() || undefined,
      address: input.address?.trim() || undefined,
      defaultCurrency: input.defaultCurrency,
      logoAssetId,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await db.businessProfiles.put(profile);
    return profile;
  }
}

export const businessProfileStore = new BusinessProfileStore();
