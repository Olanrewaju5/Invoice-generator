"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAutoSaveForm } from "@/lib/hooks/use-auto-save-form";
import { itemsStepSchema, type ItemsFormValues } from "@/lib/validation/invoice";

interface ItemsStepFormProps {
  initialValues: ItemsFormValues;
  onAutoSave: (values: ItemsFormValues) => Promise<void> | void;
  onContinue: (values: ItemsFormValues) => Promise<void> | void;
}

function createItem() {
  return {
    id: crypto.randomUUID(),
    description: "",
    quantity: 1,
    unitPrice: 0,
  };
}

export function ItemsStepForm({
  initialValues,
  onAutoSave,
  onContinue,
}: ItemsStepFormProps) {
  const form = useForm<ItemsFormValues>({
    resolver: zodResolver(itemsStepSchema),
    defaultValues: initialValues,
  });

  const fieldArray = useFieldArray({
    control: form.control,
    name: "items",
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
      <div className="grid gap-4">
        {fieldArray.fields.map((field, index) => (
          <div key={field.id} className="rounded-lg border border-black/10 bg-neutral-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-numeric text-sm font-semibold text-neutral-800">Item {index + 1}</p>
              {fieldArray.fields.length > 1 ? (
                <button
                  className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-black transition hover:bg-neutral-200"
                  type="button"
                  onClick={() => fieldArray.remove(index)}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              ) : null}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[1.7fr_0.7fr]">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Item name</span>
                <Input
                  aria-label={`Item ${index + 1} name`}
                  placeholder="Product or service"
                  {...form.register(`items.${index}.description`)}
                />
                <p className="text-sm font-medium text-neutral-700">
                  {form.formState.errors.items?.[index]?.description?.message}
                </p>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-neutral-800">Qty</span>
                <Input
                  className="font-numeric"
                  aria-label={`Item ${index + 1} quantity`}
                  min={1}
                  step="1"
                  type="number"
                  {...form.register(`items.${index}.quantity`, { valueAsNumber: true })}
                />
                <p className="text-sm font-medium text-neutral-700">
                  {form.formState.errors.items?.[index]?.quantity?.message}
                </p>
              </label>
            </div>
          </div>
        ))}
      </div>

      <Button
        className="justify-center gap-2"
        type="button"
        variant="secondary"
        onClick={() => fieldArray.append(createItem())}
      >
        <Plus className="h-5 w-5" />
        Add another item
      </Button>

      <p className="text-sm font-medium text-neutral-700">{form.formState.errors.items?.message}</p>

      <Button fullWidth type="submit">
        Save and continue
      </Button>
    </form>
  );
}
