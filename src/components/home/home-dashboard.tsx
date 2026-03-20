"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  ShieldCheck,
  Sparkles,
  Receipt,
  Smartphone,
  WalletCards,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatCurrency, getCurrencyMeta } from "@/lib/currency";
import { getResumeStepHref } from "@/lib/invoice-routes";
import { businessProfileStore } from "@/lib/repositories/business-profile-store";
import { invoiceStore } from "@/lib/repositories/invoice-store";

export function HomeDashboard() {
  const data = useLiveQuery(async () => {
    const [profile, latestDraft] = await Promise.all([
      businessProfileStore.get(),
      invoiceStore.getLatestDraft(),
    ]);

    return {
      profile,
      latestDraft,
    };
  }, []);

  const profile = data?.profile;
  const latestDraft = data?.latestDraft;
  const savedCurrency = profile ? getCurrencyMeta(profile.defaultCurrency) : null;

  return (
    <AppShell>
      <Panel className="overflow-hidden p-0">
        <div className="grid gap-0 lg:grid-cols-[1.35fr_0.95fr]">
          <div className="relative overflow-hidden bg-[linear-gradient(180deg,#171717_0%,#000000_100%)] px-6 py-7 text-white sm:px-8 sm:py-10">
            <div className="pointer-events-none absolute inset-x-6 top-0 h-48 rounded-b-xl bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_52%)]" />
            <div className="relative space-y-6">
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/12 px-4 py-2 text-sm font-medium text-white/90">
                  <Smartphone className="h-4 w-4" />
                  SimpleInvoice MVP
                </span>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/80">
                  <ShieldCheck className="h-4 w-4" />
                  Saved on this phone
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="max-w-2xl font-display text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                  Make a clean invoice in under one minute.
                </h1>
                <p className="max-w-xl text-base leading-8 text-white/80 sm:text-lg">
                  Big buttons. Short steps. Branded PDF. Share by WhatsApp when you are ready.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "3 quick steps", helper: "From setup to PDF", icon: Clock3 },
                  { label: "Auto totals", helper: "Tax and discount ready", icon: WalletCards },
                  { label: "WhatsApp friendly", helper: "Share after download", icon: Sparkles },
                ].map(({ label, helper, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-white/10 bg-white/8 px-4 py-4 backdrop-blur"
                  >
                    <Icon className="mb-3 h-5 w-5 text-white" />
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="mt-1 text-sm text-white/72">{helper}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-white/12 bg-white/8 p-4 backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
                      How it works
                    </p>
                    <p className="mt-2 text-xl font-semibold">Set business. Add items. Send invoice.</p>
                  </div>
                  <div className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/80">
                    Offline after first load
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "1. Set business", icon: Building2 },
                    { label: "2. Add items", icon: Receipt },
                    { label: "3. Download PDF", icon: FileText },
                  ].map(({ label, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-md border border-white/10 bg-white/6 px-4 py-4"
                    >
                      <Icon className="mb-3 h-5 w-5 text-white" />
                      <p className="text-sm font-semibold">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={profile ? "/invoices/new" : "/setup"} className="sm:min-w-56">
                  <Button className="w-full bg-white text-black hover:bg-neutral-200">
                    {profile ? "Make invoice" : "Set up business"}
                  </Button>
                </Link>
                {latestDraft ? (
                  <Link href={getResumeStepHref(latestDraft)} className="sm:min-w-56">
                    <Button
                      className="w-full border border-white/18 bg-transparent text-white hover:bg-white/10"
                      variant="secondary"
                    >
                      Continue last draft
                    </Button>
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
          <div className="grid gap-4 bg-neutral-50 p-6 sm:p-8">
            <Panel className="bg-white">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-neutral-100 p-3 text-black">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-500">Business</p>
                  <p className="text-lg font-semibold text-foreground">
                    {profile?.businessName ?? "Not added yet"}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-neutral-100 px-3 py-2 text-xs font-semibold text-black">
                  {savedCurrency ? `${savedCurrency.symbol} ${savedCurrency.code}` : "Add details once"}
                </span>
                <span className="rounded-full bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-600">
                  Logo + contact reused
                </span>
              </div>
              <p className="mt-4 text-sm text-neutral-600">
                {profile
                  ? `${getCurrencyMeta(profile.defaultCurrency).label} is saved as the default currency.`
                  : "Add your logo, business name, and contact details once. We reuse it on every invoice."}
              </p>
              <Link href="/setup" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-black">
                {profile ? "Edit business details" : "Add business details"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Panel>

            <Panel className="bg-white">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-neutral-100 p-3 text-black">
                  <BadgeDollarSign className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-500">Latest draft</p>
                  <p className="text-lg font-semibold text-foreground">
                    {latestDraft?.invoiceNumber ?? "No draft yet"}
                  </p>
                </div>
              </div>
              {latestDraft ? (
                <div className="mt-4 rounded-lg bg-neutral-100 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Ready to continue</p>
                  <p className="font-numeric mt-2 text-xl font-semibold text-foreground">
                    {formatCurrency(latestDraft.totals.grandTotal, latestDraft.currency)}
                  </p>
                </div>
              ) : null}
              <p className="mt-4 text-sm text-neutral-600">
                {latestDraft
                  ? `${latestDraft.customer.name || "Unnamed customer"} • ${formatCurrency(latestDraft.totals.grandTotal, latestDraft.currency)}`
                  : "Create one invoice and it stays saved on this device, even if the internet drops."}
              </p>
              {latestDraft ? (
                <Link
                  href={getResumeStepHref(latestDraft)}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-black"
                >
                  Continue draft
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
            </Panel>

            <Panel className="bg-white">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-neutral-100 p-3 text-black">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-500">Offline ready</p>
                  <p className="text-lg font-semibold text-foreground">Works after first load</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-neutral-600">
                Open SimpleInvoice once. After that, you can keep making invoices with the saved app shell and local data.
              </p>
            </Panel>
          </div>
        </div>
      </Panel>
    </AppShell>
  );
}
