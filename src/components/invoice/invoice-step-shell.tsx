import Link from "next/link";
import { ChevronLeft, ReceiptText, Store, WalletCards } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Panel } from "@/components/ui/panel";
import { StepProgress } from "@/components/ui/step-progress";
import { formatCurrency } from "@/lib/currency";
import type { BusinessProfile, InvoiceRecord, InvoiceStepId } from "@/lib/types";

interface InvoiceStepShellProps {
  currentStep: InvoiceStepId;
  invoice: InvoiceRecord;
  business: BusinessProfile;
  title: string;
  subtitle: string;
  backHref: string;
  children: React.ReactNode;
}

export function InvoiceStepShell({
  currentStep,
  invoice,
  business,
  title,
  subtitle,
  backHref,
  children,
}: InvoiceStepShellProps) {
  return (
    <AppShell>
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-700 shadow-sm ring-1 ring-black/8"
            href={backHref}
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white">
            <Store className="h-4 w-4" />
            {business.businessName}
          </div>
        </div>

        <StepProgress currentStep={currentStep} />

        <div className="grid gap-5 lg:grid-cols-[1.55fr_0.85fr]">
          <Panel className="grid gap-5">
            <div className="space-y-2">
              <p className="font-numeric text-sm font-semibold uppercase tracking-[0.2em] text-black">
                {invoice.invoiceNumber}
              </p>
              <h1 className="font-display text-4xl tracking-[-0.04em] text-foreground">{title}</h1>
              <p className="max-w-2xl text-base leading-8 text-neutral-600">{subtitle}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-neutral-100 px-4 py-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-neutral-500">
                  <ReceiptText className="h-4 w-4 text-black" />
                  Draft
                </div>
                <p className="font-numeric mt-2 text-lg font-semibold text-foreground">{invoice.invoiceNumber}</p>
              </div>
              <div className="rounded-lg bg-white px-4 py-4 ring-1 ring-black/6">
                <div className="flex items-center gap-2 text-sm font-semibold text-neutral-500">
                  <WalletCards className="h-4 w-4 text-black" />
                  Total
                </div>
                <p className="font-numeric mt-2 text-lg font-semibold text-foreground">
                  {formatCurrency(invoice.totals.grandTotal, invoice.currency)}
                </p>
              </div>
              <div className="rounded-lg bg-white px-4 py-4 ring-1 ring-black/6">
                <p className="text-sm font-semibold text-neutral-500">Items</p>
                <p className="font-numeric mt-2 text-lg font-semibold text-foreground">{invoice.totals.itemCount}</p>
              </div>
            </div>
            {children}
          </Panel>

          <Panel className="h-fit bg-neutral-50 lg:sticky lg:top-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Saved business</p>
            <h2 className="mt-3 text-2xl font-semibold text-foreground">{business.businessName}</h2>
            <div className="mt-4 rounded-lg bg-black px-4 py-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Current total</p>
              <p className="font-numeric mt-2 text-3xl font-semibold">
                {formatCurrency(invoice.totals.grandTotal, invoice.currency)}
              </p>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-neutral-600">
              <p>{business.contactName || "No contact name added yet"}</p>
              <p>{business.phone || "No phone added yet"}</p>
              <p>{business.email || "No email added yet"}</p>
              <p>{business.address || "No address added yet"}</p>
            </div>
            <div className="mt-6 rounded-lg bg-neutral-100 p-4 text-sm text-neutral-600">
              Auto-save is on. You can leave and come back to this draft later.
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
