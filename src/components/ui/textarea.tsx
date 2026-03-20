import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-md border border-black/12 bg-white px-4 py-3 text-base text-foreground shadow-sm outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-4 focus:ring-black/8",
        className,
      )}
      {...props}
    />
  );
}
