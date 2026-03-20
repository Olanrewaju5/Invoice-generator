"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-black text-white shadow-[0_18px_40px_-28px_rgba(10,10,10,0.55)] hover:bg-neutral-800",
  secondary:
    "bg-white text-foreground ring-1 ring-black/12 hover:bg-neutral-100",
  ghost: "bg-transparent text-foreground hover:bg-neutral-100",
};

export function Button({
  className,
  variant = "primary",
  fullWidth,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-14 items-center justify-center rounded-md px-5 text-base font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/10 disabled:cursor-not-allowed disabled:opacity-50",
        variantClasses[variant],
        fullWidth && "w-full",
        className,
      )}
      type={type}
      {...props}
    />
  );
}
