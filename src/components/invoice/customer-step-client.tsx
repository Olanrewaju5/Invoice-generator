"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { CustomerStepForm } from "@/components/invoice/customer-step-form";
import { InvoiceStepShell } from "@/components/invoice/invoice-step-shell";
import { Panel } from "@/components/ui/panel";
import { useInvoiceBundle } from "@/lib/hooks/use-invoice-bundle";
import { getInvoiceStepHref } from "@/lib/invoice-routes";
import { updateInvoiceDraft } from "@/lib/services/invoice-service";
import type { CustomerFormValues } from "@/lib/validation/invoice";

interface CustomerStepClientProps {
  invoiceId: string;
}

export function CustomerStepClient({ invoiceId }: CustomerStepClientProps) {
  const router = useRouter();
  const state = useInvoiceBundle(invoiceId);

  if (!state) {
    return <Panel className="mx-auto mt-10 max-w-xl">Loading invoice...</Panel>;
  }

  if (state.error || !state.bundle) {
    return <Panel className="mx-auto mt-10 max-w-xl">{state.error ?? "Could not load invoice."}</Panel>;
  }

  return (
    <InvoiceStepShell
      backHref="/"
      business={state.bundle.businessProfile}
      currentStep="customer"
      invoice={state.bundle.invoice}
      subtitle="Use short details. Name is the only required field."
      title="Who is paying you?"
    >
      <CustomerStepForm
        initialValues={{
          name: state.bundle.invoice.customer.name,
          phone: state.bundle.invoice.customer.phone ?? "",
          email: state.bundle.invoice.customer.email ?? "",
          address: state.bundle.invoice.customer.address ?? "",
        }}
        onAutoSave={async (values: CustomerFormValues) => {
          await updateInvoiceDraft(invoiceId, {
            customer: values,
          });
        }}
        onContinue={async (values: CustomerFormValues) => {
          await updateInvoiceDraft(invoiceId, {
            customer: values,
            lastCompletedStep: "customer",
          });
          startTransition(() => {
            router.push(getInvoiceStepHref(invoiceId, "items"));
          });
        }}
      />
    </InvoiceStepShell>
  );
}
