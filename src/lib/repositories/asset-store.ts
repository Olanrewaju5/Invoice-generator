import { db } from "@/lib/db";
import type { AssetRecord } from "@/lib/types";

function getMimeTypeFromDataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:(.*?);base64,/);
  return match?.[1] ?? "image/png";
}

class AssetStore {
  async getById(id: string) {
    return db.assets.get(id);
  }

  async saveLogo(dataUrl: string) {
    const now = new Date().toISOString();
    const asset: AssetRecord = {
      id: crypto.randomUUID(),
      kind: "logo",
      dataUrl,
      mimeType: getMimeTypeFromDataUrl(dataUrl),
      createdAt: now,
      updatedAt: now,
    };

    await db.assets.put(asset);
    return asset;
  }
}

export const assetStore = new AssetStore();
