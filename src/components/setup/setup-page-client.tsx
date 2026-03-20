"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { BadgeDollarSign, ImagePlus, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Panel } from "@/components/ui/panel";
import { assetStore } from "@/lib/repositories/asset-store";
import { businessProfileStore } from "@/lib/repositories/business-profile-store";
import { syncGateway } from "@/lib/repositories/sync-gateway";
import { BusinessSetupForm } from "@/components/setup/business-setup-form";
import { DEFAULT_CURRENCY } from "@/lib/constants";
import type { BusinessProfileFormValues } from "@/lib/validation/business-profile";

export function SetupPageClient() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const data = useLiveQuery(async () => {
    const profile = await businessProfileStore.get();
    const logo = profile?.logoAssetId ? await assetStore.getById(profile.logoAssetId) : undefined;

    return {
      profile,
      logo,
    };
  }, []);

  const initialValues: BusinessProfileFormValues = {
    businessName: data?.profile?.businessName ?? "",
    contactName: data?.profile?.contactName ?? "",
    phone: data?.profile?.phone ?? "",
    email: data?.profile?.email ?? "",
    address: data?.profile?.address ?? "",
    defaultCurrency: data?.profile?.defaultCurrency ?? DEFAULT_CURRENCY,
    logoDataUrl: data?.logo?.dataUrl ?? undefined,
  };

  return (
    <AppShell>
      <div className="mx-auto grid w-full max-w-4xl gap-5">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <Panel className="bg-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black">Step 1</p>
            <h1 className="mt-3 font-display text-4xl tracking-[-0.04em] text-foreground">Let us brand your invoice.</h1>
            <p className="mt-3 max-w-2xl text-base leading-8 text-neutral-600">
              Save your logo, shop name, and contact details once. We will place them on every PDF automatically.
            </p>
          </Panel>

          <Panel className="bg-neutral-50">
            <div className="grid gap-4">
              {[
                {
                  title: "Fast first setup",
                  body: "You can start with only your business name and add the rest later.",
                  icon: ShieldCheck,
                },
                {
                  title: "Logo ready",
                  body: "A simple photo or shop logo is enough for the PDF.",
                  icon: ImagePlus,
                },
                {
                  title: "Currency saved",
                  body: "Your selected currency becomes the default for new invoices.",
                  icon: BadgeDollarSign,
                },
              ].map(({ title, body, icon: Icon }) => (
                <div key={title} className="flex items-start gap-3 rounded-lg bg-white px-4 py-4 shadow-sm">
                  <span className="rounded-full bg-neutral-100 p-3 text-black">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <BusinessSetupForm
          initialValues={initialValues}
          saving={saving}
          onSave={async (values) => {
            setSaving(true);

            try {
              const profile = await businessProfileStore.save(values);
              await syncGateway.queueBusinessSync(profile);
              startTransition(() => {
                router.push("/");
              });
            } finally {
              setSaving(false);
            }
          }}
        />
      </div>
    </AppShell>
  );
}
