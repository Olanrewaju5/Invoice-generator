"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

interface UseAutoSaveFormOptions<TValues extends FieldValues> {
  form: UseFormReturn<TValues>;
  onAutoSave: (values: TValues) => Promise<void> | void;
  delay?: number;
}

export function useAutoSaveForm<TValues extends FieldValues>({
  form,
  onAutoSave,
  delay = 500,
}: UseAutoSaveFormOptions<TValues>) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useEffectEvent(async (values: TValues) => {
    await onAutoSave(values);
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        void save(value as TValues);
      }, delay);
    });

    return () => {
      subscription.unsubscribe();

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [delay, form]);
}
