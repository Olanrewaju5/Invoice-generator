import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export default function OfflinePage() {
  return (
    <AppShell>
      <Panel className="mx-auto mt-16 max-w-xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black">Offline</p>
        <h1 className="mt-4 font-display text-4xl tracking-[-0.04em] text-foreground">You are offline right now.</h1>
        <p className="mt-3 text-base leading-8 text-neutral-600">
          If you opened SimpleInvoice before, your saved screens and drafts should still work when you go back.
        </p>
        <Link className="mt-6 inline-flex" href="/">
          <Button>Go home</Button>
        </Link>
      </Panel>
    </AppShell>
  );
}
