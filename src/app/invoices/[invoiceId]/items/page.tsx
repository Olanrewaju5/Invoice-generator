import { ItemsStepClient } from "@/components/invoice/items-step-client";

interface ItemsPageProps {
  params: Promise<{
    invoiceId: string;
  }>;
}

export default async function ItemsPage({ params }: ItemsPageProps) {
  const { invoiceId } = await params;
  return <ItemsStepClient invoiceId={invoiceId} />;
}
