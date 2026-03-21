"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, MessageCircleMore, PenSquare } from "lucide-react";
import { InvoicePreviewCard } from "@/components/invoice/invoice-preview-card";
import { InvoiceStepShell } from "@/components/invoice/invoice-step-shell";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatCurrency } from "@/lib/currency";
import { useInvoiceBundle } from "@/lib/hooks/use-invoice-bundle";
import { getInvoiceStepHref } from "@/lib/invoice-routes";
import {
  finalizeInvoice,
  generateInvoicePdf,
  shareInvoice,
} from "@/lib/services/invoice-service";
import {
  downloadBlob,
  makePdfFileName,
  openPendingWindow,
  shouldOpenPdfInWindow,
} from "@/lib/utils";

function createPdfBlob(pdfBytes: Uint8Array) {
  const buffer = pdfBytes.buffer as ArrayBuffer;
  const sliced = buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.byteLength);
  return new Blob([sliced], { type: "application/pdf" });
}

interface PreviewStepClientProps {
  invoiceId: string;
}

export function PreviewStepClient({ invoiceId }: PreviewStepClientProps) {
  const [working, setWorking] = useState<"download" | "share" | null>(null);
  const [status, setStatus] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const state = useInvoiceBundle(invoiceId);

  if (!state) {
    return <Panel className="mx-auto mt-10 max-w-xl">Loading preview...</Panel>;
  }

  if (state.error || !state.bundle) {
    return <Panel className="mx-auto mt-10 max-w-xl">{state.error ?? "Could not load invoice."}</Panel>;
  }

  const { businessProfile, invoice, logoAsset } = state.bundle;

  return (
    <InvoiceStepShell
      backHref={getInvoiceStepHref(invoiceId, "pricing")}
      business={businessProfile}
      currentStep="preview"
      invoice={invoice}
      subtitle="Check the preview, then download the PDF or share it."
      title="Your invoice is ready."
    >
      <div className="grid gap-5">
        <Panel className="grid gap-4 bg-[linear-gradient(180deg,#171717_0%,#000000_100%)] text-white">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Final step</p>
              <h2 className="mt-2 font-display text-3xl tracking-[-0.04em]">Download it or send it now.</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/80">
                Your invoice has been calculated already. Tap download for a clean PDF, or share to hand it off quickly.
              </p>
            </div>
            <div className="rounded-lg bg-white/10 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Grand total</p>
              <p className="font-numeric mt-2 text-2xl font-semibold">
                {formatCurrency(invoice.totals.grandTotal, invoice.currency)}
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              className="gap-2 bg-white text-black hover:bg-neutral-200"
              disabled={working !== null}
              onClick={async () => {
                setWorking("download");
                setStatus(null);
                const pendingWindow = shouldOpenPdfInWindow() ? openPendingWindow() : null;

                try {
                  const finalized = await finalizeInvoice(invoiceId);
                  const pdfBytes = await generateInvoicePdf(invoiceId, finalized.templateId);
                  const blob = createPdfBlob(pdfBytes);
                  const method = await downloadBlob(blob, makePdfFileName(finalized.invoiceNumber), {
                    pendingWindow,
                  });
                  setStatus({
                    tone: "success",
                    message:
                      method === "download"
                        ? "PDF downloaded."
                        : "Invoice opened in your browser. Use your browser's share or download option to save it.",
                  });
                } catch (error) {
                  pendingWindow?.close();
                  setStatus({
                    tone: "error",
                    message:
                      error instanceof Error ? error.message : "Could not prepare the PDF right now.",
                  });
                } finally {
                  setWorking(null);
                }
              }}
            >
              <Download className="h-5 w-5" />
              {working === "download" ? "Preparing PDF..." : "Download PDF"}
            </Button>

            <Button
              className="gap-2 border border-white/18 bg-transparent text-white hover:bg-white/10"
              disabled={working !== null}
              onClick={async () => {
                setWorking("share");
                setStatus(null);

                try {
                  const result = await shareInvoice(invoiceId);
                  setStatus({
                    tone: "success",
                    message:
                      result.method === "native"
                        ? "Share sheet opened."
                        : result.method === "download"
                          ? "PDF downloaded. A WhatsApp message window should also open."
                          : "Invoice opened in your browser. Use your browser's share or download option to save it.",
                  });
                } catch (error) {
                  setStatus({
                    tone: "error",
                    message:
                      error instanceof Error ? error.message : "Could not prepare the share file right now.",
                  });
                } finally {
                  setWorking(null);
                }
              }}
            >
              <MessageCircleMore className="h-5 w-5" />
              {working === "share" ? "Sharing..." : "Share"}
            </Button>
          </div>
        </Panel>

        <InvoicePreviewCard business={businessProfile} invoice={invoice} logo={logoAsset} />

        <Panel className="grid gap-3">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Quick edits</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/setup">
              <Button className="gap-2" variant="secondary">
                <PenSquare className="h-5 w-5" />
                Edit business
              </Button>
            </Link>
            <Link href={getInvoiceStepHref(invoiceId, "customer")}>
              <Button variant="ghost">Edit customer</Button>
            </Link>
            <Link href={getInvoiceStepHref(invoiceId, "items")}>
              <Button variant="ghost">Edit items</Button>
            </Link>
            <Link href={getInvoiceStepHref(invoiceId, "pricing")}>
              <Button variant="ghost">Edit prices</Button>
            </Link>
          </div>
        </Panel>

        {status ? (
          <Panel
            className={
              status.tone === "error"
                ? "border border-black bg-black text-sm font-medium text-white"
                : "border border-black/10 bg-neutral-100 text-sm font-medium text-black"
            }
          >
            {status.message}
          </Panel>
        ) : null}
      </div>
    </InvoiceStepShell>
  );
}
