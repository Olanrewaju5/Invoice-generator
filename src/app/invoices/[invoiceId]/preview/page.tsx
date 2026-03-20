import { PreviewStepClient } from "@/components/invoice/preview-step-client";

interface PreviewPageProps {
  params: Promise<{
    invoiceId: string;
  }>;
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { invoiceId } = await params;
  return <PreviewStepClient invoiceId={invoiceId} />;
}
