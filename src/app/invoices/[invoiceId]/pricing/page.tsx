import { PricingStepClient } from "@/components/invoice/pricing-step-client";

interface PricingPageProps {
  params: Promise<{
    invoiceId: string;
  }>;
}

export default async function PricingPage({ params }: PricingPageProps) {
  const { invoiceId } = await params;
  return <PricingStepClient invoiceId={invoiceId} />;
}
