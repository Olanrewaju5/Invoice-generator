import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-black/10 bg-white p-5 shadow-[0_18px_48px_-36px_rgba(10,10,10,0.3)]",
        className,
      )}
      {...props}
    />
  );
}
