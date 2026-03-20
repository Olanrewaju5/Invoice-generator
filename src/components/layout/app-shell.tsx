import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
  className?: string;
}

export function AppShell({ children, className }: AppShellProps) {
  return (
    <main
      className={cn(
        "relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_top_left,_rgba(10,10,10,0.08),_transparent_48%),radial-gradient(circle_at_top_right,_rgba(10,10,10,0.05),_transparent_36%)]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
    </main>
  );
}
