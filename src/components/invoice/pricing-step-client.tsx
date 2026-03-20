"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { InvoiceStepShell } from "@/components/invoice/invoice-step-shell";
import { PricingStepForm } from "@/components/invoice/pricing-step-form";
import { Panel } from "@/components/ui/panel";
import { useInvoiceBundle } from "@/lib/hooks/use-invoice-bundle";
import { getInvoiceStepHref } from "@/lib/invoice-routes";
import { updateInvoiceDraft } from "@/lib/services/invoice-service";
import type { PricingFormValues } from "@/lib/validation/invoice";

interface PricingStepClientProps {
  invoiceId: string;
}

export function PricingStepClient({ invoiceId }: PricingStepClientProps) {
  const router = useRouter();
  const state = useInvoiceBundle(invoiceId);

  if (!state) {
    return <Panel className="mx-auto mt-10 max-w-xl">Loading pricing...</Panel>;
  }

  if (state.error || !state.bundle) {
    return <Panel className="mx-auto mt-10 max-w-xl">{state.error ?? "Could not load invoice."}</Panel>;
  }

  return (
    <InvoiceStepShell
      backHref={getInvoiceStepHref(invoiceId, "items")}
      business={state.bundle.businessProfile}
      currentStep="pricing"
      invoice={state.bundle.invoice}
      subtitle="Add price for each line, then apply discount or tax if needed."
      title="How much should the customer pay?"
    >
      <PricingStepForm
        initialValues={{
          currency: state.bundle.invoice.currency,
          items: state.bundle.invoice.items,
          pricing: state.bundle.invoice.pricing,
        }}
        onAutoSave={async (values: PricingFormValues) => {
          await updateInvoiceDraft(invoiceId, {
            currency: values.currency,
            items: values.items,
            pricing: values.pricing,
          });
        }}
        onContinue={async (values: PricingFormValues) => {
          await updateInvoiceDraft(invoiceId, {
            currency: values.currency,
            items: values.items,
            pricing: values.pricing,
            lastCompletedStep: "pricing",
          });
          startTransition(() => {
            router.push(getInvoiceStepHref(invoiceId, "preview"));
          });
        }}
      />
    </InvoiceStepShell>
  );
}
