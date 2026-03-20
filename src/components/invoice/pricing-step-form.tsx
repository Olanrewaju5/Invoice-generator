"use client";

import { useDeferredValue, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CURRENCY_OPTIONS } from "@/lib/constants";
import { formatCurrency } from "@/lib/currency";
import { useAutoSaveForm } from "@/lib/hooks/use-auto-save-form";
import { calculateInvoiceTotals } from "@/lib/services/invoice-service";
import { pricingStepSchema, type PricingFormValues } from "@/lib/validation/invoice";

interface PricingStepFormProps {
  initialValues: PricingFormValues;
  onAutoSave: (values: PricingFormValues) => Promise<void> | void;
  onContinue: (values: PricingFormValues) => Promise<void> | void;
}

export function PricingStepForm({
  initialValues,
  onAutoSave,
  onContinue,
}: PricingStepFormProps) {
  const form = useForm<PricingFormValues>({
    resolver: zodResolver(pricingStepSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    form.reset(initialValues);
  }, [form, initialValues]);

  useAutoSaveForm({ form, onAutoSave });

  const watchedItems = useWatch({
    control: form.control,
    name: "items",
  });
  const watchedPricing = useWatch({
    control: form.control,
    name: "pricing",
  });
  const watchedCurrency = useWatch({
    control: form.control,
    name: "currency",
  });
  const deferredItems = useDeferredValue(watchedItems);
  const deferredPricing = useDeferredValue(watchedPricing);
  const liveTotals = calculateInvoiceTotals({
    items: deferredItems ?? initialValues.items,
    pricing: deferredPricing ?? initialValues.pricing,
  });

  return (
    <form
      className="grid gap-5"
      onSubmit={form.handleSubmit(async (values) => {
        await onContinue(values);
      })}
    >
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-neutral-800">Currency</span>
        <Select aria-label="Invoice currency" className="font-numeric" {...form.register("currency")}>
          {CURRENCY_OPTIONS.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currency.symbol} {currency.label}
            </option>
          ))}
        </Select>
      </label>

      <div className="grid gap-4">
        {(watchedItems ?? initialValues.items).map((item, index) => (
          <div key={item.id} className="rounded-lg border border-black/10 bg-neutral-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-neutral-800">{item.description || `Item ${index + 1}`}</p>
                <p className="font-numeric text-sm text-neutral-500">Quantity: {item.quantity}</p>
              </div>
            </div>
            <label className="mt-4 grid gap-2">
              <span className="text-sm font-semibold text-neutral-800">Unit price</span>
              <Input
                className="font-numeric"
                aria-label={`${item.description || `Item ${index + 1}`} unit price`}
                min={0}
                step="0.01"
                type="number"
                {...form.register(`items.${index}.unitPrice`, { valueAsNumber: true })}
              />
              <p className="text-sm font-medium text-neutral-700">
                {form.formState.errors.items?.[index]?.unitPrice?.message}
              </p>
            </label>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-neutral-800">Discount</span>
          <Input
            className="font-numeric"
            aria-label="Discount"
            min={0}
            step="0.01"
            type="number"
            {...form.register("pricing.discount", { valueAsNumber: true })}
          />
        </label>
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-neutral-800">Tax %</span>
          <Input
            className="font-numeric"
            aria-label="Tax rate"
            min={0}
            step="0.01"
            type="number"
            {...form.register("pricing.taxRate", { valueAsNumber: true })}
          />
          <p className="text-sm font-medium text-neutral-700">{form.formState.errors.pricing?.taxRate?.message}</p>
        </label>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-semibold text-neutral-800">Notes</span>
        <Textarea aria-label="Notes" placeholder="Extra note for the customer" {...form.register("pricing.notes")} />
      </label>

      <Panel className="grid gap-3 bg-neutral-50">
        <div className="flex items-center justify-between text-sm text-neutral-500">
          <span>Subtotal</span>
          <span className="font-numeric">{formatCurrency(liveTotals.subtotal, watchedCurrency ?? initialValues.currency)}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-neutral-500">
          <span>Discount</span>
          <span className="font-numeric">{formatCurrency(liveTotals.discount, watchedCurrency ?? initialValues.currency)}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-neutral-500">
          <span>Tax</span>
          <span className="font-numeric">{formatCurrency(liveTotals.tax, watchedCurrency ?? initialValues.currency)}</span>
        </div>
        <div className="flex items-center justify-between text-lg font-semibold text-foreground">
          <span>Grand total</span>
          <span className="font-numeric">{formatCurrency(liveTotals.grandTotal, watchedCurrency ?? initialValues.currency)}</span>
        </div>
      </Panel>

      <Button fullWidth type="submit">
        Preview invoice
      </Button>
    </form>
  );
}
