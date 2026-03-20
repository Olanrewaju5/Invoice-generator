"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAutoSaveForm } from "@/lib/hooks/use-auto-save-form";
import {
  customerStepSchema,
  type CustomerFormValues,
} from "@/lib/validation/invoice";

interface CustomerStepFormProps {
  initialValues: CustomerFormValues;
  onAutoSave: (values: CustomerFormValues) => Promise<void> | void;
  onContinue: (values: CustomerFormValues) => Promise<void> | void;
}

export function CustomerStepForm({
  initialValues,
  onAutoSave,
  onContinue,
}: CustomerStepFormProps) {
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerStepSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    form.reset(initialValues);
  }, [form, initialValues]);

  useAutoSaveForm({ form, onAutoSave });

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onContinue(values);
      })}
    >
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-neutral-800">Customer name</span>
        <Input aria-label="Customer name" placeholder="Who is this invoice for?" {...form.register("name")} />
        <p className="text-sm font-medium text-neutral-700">{form.formState.errors.name?.message}</p>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-neutral-800">Phone</span>
          <Input aria-label="Customer phone" placeholder="+234..." {...form.register("phone")} />
        </label>
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-neutral-800">Email</span>
          <Input aria-label="Customer email" placeholder="name@company.com" {...form.register("email")} />
          <p className="text-sm font-medium text-neutral-700">{form.formState.errors.email?.message}</p>
        </label>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-semibold text-neutral-800">Address</span>
        <Textarea aria-label="Customer address" placeholder="Customer address" {...form.register("address")} />
      </label>

      <Button className="mt-2" fullWidth type="submit">
        Save and continue
      </Button>
    </form>
  );
}
