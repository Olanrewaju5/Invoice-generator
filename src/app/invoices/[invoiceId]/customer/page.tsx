import { CustomerStepClient } from "@/components/invoice/customer-step-client";

interface CustomerPageProps {
  params: Promise<{
    invoiceId: string;
  }>;
}

export default async function CustomerPage({ params }: CustomerPageProps) {
  const { invoiceId } = await params;
  return <CustomerStepClient invoiceId={invoiceId} />;
}
