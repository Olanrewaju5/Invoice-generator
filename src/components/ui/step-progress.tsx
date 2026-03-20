import { CheckCircle2 } from "lucide-react";
import { INVOICE_STEPS } from "@/lib/constants";
import type { InvoiceStepId } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StepProgressProps {
  currentStep: InvoiceStepId;
}

export function StepProgress({ currentStep }: StepProgressProps) {
  const currentIndex = INVOICE_STEPS.findIndex((step) => step.id === currentStep);

  return (
    <div className="-mx-1 grid auto-cols-[minmax(220px,1fr)] grid-flow-col gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid-flow-row sm:grid-cols-4 sm:px-0">
      {INVOICE_STEPS.map((step, index) => {
        const isCurrent = step.id === currentStep;
        const isComplete = index < currentIndex;

        return (
          <div
            key={step.id}
            className={cn(
              "min-w-0 rounded-lg border px-4 py-4 transition",
              isCurrent
                ? "border-black bg-black text-white"
                : "border-black/8 bg-white text-neutral-600",
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold",
                  isCurrent ? "bg-white text-black" : "bg-neutral-100 text-black",
                )}
              >
                {isComplete ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
              </span>
              <div className="min-w-0">
                <p className={cn("text-sm font-semibold", isCurrent ? "text-white" : "text-foreground")}>
                  {step.label}
                </p>
                <p
                  className={cn(
                    "text-xs leading-5",
                    isCurrent ? "text-white/80" : "text-neutral-500",
                  )}
                >
                  {step.helper}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
