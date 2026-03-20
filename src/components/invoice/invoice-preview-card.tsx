import Image from "next/image";
import { formatCurrency } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";
import type { AssetRecord, BusinessProfile, InvoiceRecord } from "@/lib/types";

interface InvoicePreviewCardProps {
  business: BusinessProfile;
  invoice: InvoiceRecord;
  logo?: AssetRecord;
}

export function InvoicePreviewCard({ business, invoice, logo }: InvoicePreviewCardProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-black/10 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 bg-black px-6 py-6 text-white">
        <div className="flex items-center gap-4">
          {logo ? (
            <Image
              alt={`${business.businessName} logo`}
              className="h-14 w-14 rounded-md object-cover"
              height={56}
              src={logo.dataUrl}
              unoptimized
              width={56}
            />
          ) : null}
          <div>
            <h3 className="font-display text-3xl tracking-[-0.04em]">{business.businessName}</h3>
            <p className="text-sm text-white/80">{business.phone || business.email || business.address}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:text-right">
          <div className="rounded-md bg-white/10 px-4 py-3 text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Invoice</p>
            <p className="font-numeric mt-2 text-lg font-semibold">{invoice.invoiceNumber}</p>
            <p className="font-numeric text-sm text-white/80">{formatShortDate(invoice.createdAt)}</p>
          </div>
          <div className="rounded-md bg-white px-4 py-3 text-right text-black">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Amount due</p>
            <p className="font-numeric mt-2 text-2xl font-semibold">
              {formatCurrency(invoice.totals.grandTotal, invoice.currency)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 px-6 py-6">
        <div className="rounded-lg bg-neutral-100 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black">Bill to</p>
          <p className="mt-3 text-2xl font-semibold text-foreground">{invoice.customer.name}</p>
          <p className="mt-2 text-sm leading-7 text-neutral-600">
            {[invoice.customer.phone, invoice.customer.email, invoice.customer.address].filter(Boolean).join(" • ") ||
              "No extra customer details added."}
          </p>
        </div>

        <div className="grid gap-3 sm:hidden">
          {invoice.items.map((item, index) => (
            <div key={item.id} className="rounded-lg border border-black/10 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                    Item {index + 1}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{item.description}</p>
                </div>
                <p className="font-numeric rounded-full bg-neutral-100 px-3 py-2 text-sm font-semibold text-neutral-800">
                  x{item.quantity}
                </p>
              </div>
              <div className="mt-4 grid gap-3 rounded-md bg-neutral-100 p-4 text-sm">
                <div className="flex items-center justify-between text-neutral-500">
                  <span>Unit price</span>
                  <span className="font-numeric">{formatCurrency(item.unitPrice, invoice.currency)}</span>
                </div>
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span>Line total</span>
                  <span className="font-numeric">{formatCurrency(item.quantity * item.unitPrice, invoice.currency)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-lg border border-black/10 sm:block">
          <div className="grid grid-cols-[1.6fr_0.55fr_0.8fr_0.8fr] gap-3 bg-black px-4 py-3 text-sm font-semibold text-white">
            <span>Description</span>
            <span>Qty</span>
            <span>Unit</span>
            <span>Total</span>
          </div>
          {invoice.items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[1.6fr_0.55fr_0.8fr_0.8fr] gap-3 border-t border-black/10 px-4 py-4 text-sm text-neutral-600"
            >
              <span className="font-medium text-foreground">{item.description}</span>
              <span className="font-numeric">{item.quantity}</span>
              <span className="font-numeric">{formatCurrency(item.unitPrice, invoice.currency)}</span>
              <span className="font-numeric font-semibold text-foreground">
                {formatCurrency(item.quantity * item.unitPrice, invoice.currency)}
              </span>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-lg border border-black/10 bg-white p-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black">Notes</p>
            <p className="mt-3 text-sm leading-7 text-neutral-600">
              {invoice.pricing.notes || "No notes added yet."}
            </p>
          </div>

          <div className="rounded-lg bg-neutral-100 p-4">
            <div className="flex items-center justify-between text-sm text-neutral-500">
              <span>Subtotal</span>
              <span className="font-numeric">{formatCurrency(invoice.totals.subtotal, invoice.currency)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-neutral-500">
              <span>Discount</span>
              <span className="font-numeric">{formatCurrency(invoice.totals.discount, invoice.currency)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-neutral-500">
              <span>Tax</span>
              <span className="font-numeric">{formatCurrency(invoice.totals.tax, invoice.currency)}</span>
            </div>
            <div className="mt-4 flex items-center justify-between text-lg font-semibold text-foreground">
              <span>Total</span>
              <span className="font-numeric">{formatCurrency(invoice.totals.grandTotal, invoice.currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
