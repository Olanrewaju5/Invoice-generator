"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { InvoiceStepShell } from "@/components/invoice/invoice-step-shell";
import { ItemsStepForm } from "@/components/invoice/items-step-form";
import { Panel } from "@/components/ui/panel";
import { useInvoiceBundle } from "@/lib/hooks/use-invoice-bundle";
import { getInvoiceStepHref } from "@/lib/invoice-routes";
import { updateInvoiceDraft } from "@/lib/services/invoice-service";
import type { ItemsFormValues } from "@/lib/validation/invoice";

interface ItemsStepClientProps {
  invoiceId: string;
}

export function ItemsStepClient({ invoiceId }: ItemsStepClientProps) {
  const router = useRouter();
  const state = useInvoiceBundle(invoiceId);

  if (!state) {
    return <Panel className="mx-auto mt-10 max-w-xl">Loading items...</Panel>;
  }

  if (state.error || !state.bundle) {
    return <Panel className="mx-auto mt-10 max-w-xl">{state.error ?? "Could not load invoice."}</Panel>;
  }

  return (
    <InvoiceStepShell
      backHref={getInvoiceStepHref(invoiceId, "customer")}
      business={state.bundle.businessProfile}
      currentStep="items"
      invoice={state.bundle.invoice}
      subtitle="Add each product or service. Quantity starts at 1 so you can move quickly."
      title="What did you sell?"
    >
      <ItemsStepForm
        initialValues={{
          items: state.bundle.invoice.items,
        }}
        onAutoSave={async (values: ItemsFormValues) => {
          await updateInvoiceDraft(invoiceId, {
            items: values.items,
          });
        }}
        onContinue={async (values: ItemsFormValues) => {
          await updateInvoiceDraft(invoiceId, {
            items: values.items,
            lastCompletedStep: "items",
          });
          startTransition(() => {
            router.push(getInvoiceStepHref(invoiceId, "pricing"));
          });
        }}
      />
    </InvoiceStepShell>
  );
}
