"use client";

import { startTransition, useEffect, useEffectEvent, useRef } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { AppShell } from "@/components/layout/app-shell";
import { Panel } from "@/components/ui/panel";
import { getInvoiceStepHref } from "@/lib/invoice-routes";
import { businessProfileStore } from "@/lib/repositories/business-profile-store";
import { createInvoiceDraft } from "@/lib/services/invoice-service";

export function NewInvoicePage() {
  const router = useRouter();
  const didCreateRef = useRef(false);
  const businessProfile = useLiveQuery(() => businessProfileStore.get(), []);

  const createDraft = useEffectEvent(async () => {
    if (didCreateRef.current) {
      return;
    }

    didCreateRef.current = true;
    const draft = await createInvoiceDraft();

    startTransition(() => {
      router.replace(getInvoiceStepHref(draft.id, "customer"));
    });
  });

  useEffect(() => {
    if (businessProfile === undefined) {
      return;
    }

    if (!businessProfile) {
      startTransition(() => {
        router.replace("/setup");
      });
      return;
    }

    void createDraft();
  }, [businessProfile, router]);

  return (
    <AppShell>
      <Panel className="mx-auto mt-16 max-w-xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black">Preparing</p>
        <h1 className="mt-4 font-display text-4xl tracking-[-0.04em] text-foreground">Starting your invoice...</h1>
        <p className="mt-3 text-base leading-8 text-neutral-600">
          We are opening a fresh draft and saving it on this device.
        </p>
      </Panel>
    </AppShell>
  );
}
