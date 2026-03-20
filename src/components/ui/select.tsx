import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "min-h-14 w-full rounded-md border border-black/12 bg-white px-4 text-base text-foreground shadow-sm outline-none transition focus:border-black focus:ring-4 focus:ring-black/8",
        className,
      )}
      {...props}
    />
  );
}
