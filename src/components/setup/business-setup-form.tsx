"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeDollarSign, Building2, ImagePlus, MapPin, Trash2 } from "lucide-react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CURRENCY_OPTIONS } from "@/lib/constants";
import { readFileAsDataUrl } from "@/lib/utils";
import {
  businessProfileSchema,
  type BusinessProfileFormValues,
} from "@/lib/validation/business-profile";

interface BusinessSetupFormProps {
  initialValues: BusinessProfileFormValues;
  onSave: (values: BusinessProfileFormValues) => Promise<void> | void;
  saving?: boolean;
}

export function BusinessSetupForm({
  initialValues,
  onSave,
  saving,
}: BusinessSetupFormProps) {
  const form = useForm<BusinessProfileFormValues>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: initialValues,
  });

  const logoDataUrl = useWatch({
    control: form.control,
    name: "logoDataUrl",
  });

  useEffect(() => {
    form.reset(initialValues);
  }, [form, initialValues]);

  return (
    <form
      className="grid gap-5"
      onSubmit={form.handleSubmit(async (values) => {
        await onSave(values);
      })}
    >
      <Panel className="grid gap-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black">Business setup</p>
          <h2 className="font-display text-3xl tracking-[-0.04em] text-foreground">Add your shop once.</h2>
          <p className="text-sm leading-7 text-neutral-600">
            We will use this name, logo, and contact on every invoice you make.
          </p>
        </div>

        <div className="rounded-lg bg-neutral-100 p-4">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-full bg-white p-3 text-black shadow-sm">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Main details</p>
              <p className="text-sm text-neutral-600">This name appears on every invoice PDF.</p>
            </div>
          </div>

          <label className="grid gap-2">
            <span className="text-sm font-semibold text-neutral-800">Business name</span>
            <Input aria-label="Business name" placeholder="Example: Mama Tega Stores" {...form.register("businessName")} />
            <p className="text-sm font-medium text-neutral-700">{form.formState.errors.businessName?.message}</p>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-white p-4 ring-1 ring-black/6">
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-full bg-neutral-100 p-3 text-black">
                <BadgeDollarSign className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">Contact</p>
                <p className="text-sm text-neutral-600">Phone and email help customers reach you.</p>
              </div>
            </div>
            <div className="grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Contact name</span>
                <Input aria-label="Contact name" placeholder="Your name" {...form.register("contactName")} />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Phone</span>
                <Input aria-label="Phone" placeholder="+234..." {...form.register("phone")} />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Email</span>
                <Input aria-label="Email" placeholder="name@shop.com" {...form.register("email")} />
                <p className="text-sm font-medium text-neutral-700">{form.formState.errors.email?.message}</p>
              </label>
            </div>
          </div>

          <div className="rounded-lg bg-white p-4 ring-1 ring-black/6">
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-full bg-neutral-100 p-3 text-black">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">Location and money</p>
                <p className="text-sm text-neutral-600">We reuse these as defaults on new invoices.</p>
              </div>
            </div>
            <div className="grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Default currency</span>
                <Select aria-label="Default currency" className="font-numeric" {...form.register("defaultCurrency")}>
                  {CURRENCY_OPTIONS.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.label}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Address</span>
                <Textarea aria-label="Address" placeholder="Shop address" {...form.register("address")} />
              </label>
            </div>
          </div>
        </div>
      </Panel>

      <Panel className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Logo</h3>
            <p className="text-sm text-neutral-600">Optional. A clear photo or simple image is fine.</p>
          </div>
          {logoDataUrl ? (
            <button
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-black transition hover:bg-neutral-100"
              type="button"
              onClick={() => form.setValue("logoDataUrl", null, { shouldDirty: true })}
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-center gap-4 rounded-lg border border-dashed border-black/18 bg-neutral-100 px-4 py-4">
          <span className="rounded-full bg-white p-3 text-black shadow-sm">
            <ImagePlus className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold text-neutral-800">Tap to add logo</span>
          <input
            accept="image/png,image/jpeg,image/jpg,image/webp"
            className="sr-only"
            type="file"
            onChange={async (event) => {
              const file = event.target.files?.[0];

              if (!file) {
                return;
              }

              const dataUrl = await readFileAsDataUrl(file);
              form.setValue("logoDataUrl", dataUrl, { shouldDirty: true });
            }}
          />
        </label>

        {logoDataUrl ? (
          <div className="flex items-center gap-4 rounded-lg border border-black/10 bg-white p-5">
            <Image
              alt="Business logo preview"
              className="h-20 w-20 rounded-md object-cover"
              height={80}
              src={logoDataUrl}
              unoptimized
              width={80}
            />
            <div>
              <p className="text-sm font-semibold text-foreground">Logo added</p>
              <p className="mt-1 text-sm text-neutral-600">
                This image will appear on the invoice header and PDF.
              </p>
            </div>
          </div>
        ) : null}
      </Panel>

      <div className="sticky bottom-3 z-10">
        <div className="rounded-lg border border-black/10 bg-white/95 p-3 shadow-[0_20px_60px_-36px_rgba(10,10,10,0.28)] backdrop-blur">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Saved on this device</p>
              <p className="text-sm text-neutral-600">You can edit these details later anytime.</p>
            </div>
          </div>
          <Button fullWidth disabled={saving} type="submit">
            {saving ? "Saving..." : "Save business details"}
          </Button>
        </div>
      </div>
    </form>
  );
}
