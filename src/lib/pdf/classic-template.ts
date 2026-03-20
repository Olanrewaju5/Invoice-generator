import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatCurrency } from "@/lib/currency";
import type { AssetRecord, BusinessProfile, InvoiceRecord } from "@/lib/types";
import { dataUrlToUint8Array, formatShortDate } from "@/lib/utils";

export interface ClassicInvoicePdfModel {
  businessName: string;
  businessLine: string;
  customerName: string;
  customerLine: string;
  invoiceNumber: string;
  issuedOn: string;
  notes?: string;
  rows: Array<{
    description: string;
    quantity: string;
    unitPrice: string;
    total: string;
  }>;
  totals: {
    subtotal: string;
    discount: string;
    tax: string;
    grandTotal: string;
  };
}

export function buildClassicInvoiceModel(invoice: InvoiceRecord, business: BusinessProfile) {
  const businessLine = [business.contactName, business.phone, business.email]
    .filter(Boolean)
    .join("  |  ");

  const customerLine = [invoice.customer.phone, invoice.customer.email, invoice.customer.address]
    .filter(Boolean)
    .join("  |  ");

  const rows = invoice.items.map((item) => ({
    description: item.description,
    quantity: String(item.quantity),
    unitPrice: formatCurrency(item.unitPrice, invoice.currency),
    total: formatCurrency(item.quantity * item.unitPrice, invoice.currency),
  }));

  return {
    businessName: business.businessName,
    businessLine,
    customerName: invoice.customer.name,
    customerLine,
    invoiceNumber: invoice.invoiceNumber,
    issuedOn: formatShortDate(invoice.createdAt),
    notes: invoice.pricing.notes,
    rows,
    totals: {
      subtotal: formatCurrency(invoice.totals.subtotal, invoice.currency),
      discount: formatCurrency(invoice.totals.discount, invoice.currency),
      tax: formatCurrency(invoice.totals.tax, invoice.currency),
      grandTotal: formatCurrency(invoice.totals.grandTotal, invoice.currency),
    },
  } satisfies ClassicInvoicePdfModel;
}

async function maybeEmbedLogo(pdfDoc: PDFDocument, logoAsset?: AssetRecord) {
  if (!logoAsset) {
    return undefined;
  }

  const { bytes, mimeType } = dataUrlToUint8Array(logoAsset.dataUrl);
  return mimeType.includes("png") ? pdfDoc.embedPng(bytes) : pdfDoc.embedJpg(bytes);
}

export async function renderClassicInvoicePdf(input: {
  invoice: InvoiceRecord;
  business: BusinessProfile;
  logo?: AssetRecord;
}) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const model = buildClassicInvoiceModel(input.invoice, input.business);
  const black = rgb(0.06, 0.06, 0.06);
  const ink = rgb(0.12, 0.12, 0.12);
  const mist = rgb(0.96, 0.96, 0.96);
  const softText = rgb(0.72, 0.72, 0.72);
  const footerText = rgb(0.4, 0.4, 0.4);

  page.drawRectangle({ x: 0, y: 720, width: page.getWidth(), height: 121, color: black });
  page.drawRectangle({ x: 42, y: 70, width: page.getWidth() - 84, height: 640, color: mist });

  const embeddedLogo = await maybeEmbedLogo(pdfDoc, input.logo);

  if (embeddedLogo) {
    page.drawImage(embeddedLogo, {
      x: 50,
      y: 744,
      width: 48,
      height: 48,
    });
  }

  page.drawText(model.businessName, {
    x: embeddedLogo ? 112 : 50,
    y: 774,
    size: 24,
    font: bold,
    color: rgb(1, 1, 1),
  });

  page.drawText(model.businessLine || input.business.address || "Simple invoices for real work.", {
    x: embeddedLogo ? 112 : 50,
    y: 752,
    size: 11,
    font,
    color: softText,
  });

  page.drawText("INVOICE", {
    x: 420,
    y: 775,
    size: 18,
    font: bold,
    color: rgb(1, 1, 1),
  });

  page.drawText(model.invoiceNumber, {
    x: 420,
    y: 754,
    size: 10,
    font,
    color: softText,
  });

  page.drawText(`Date: ${model.issuedOn}`, {
    x: 420,
    y: 738,
    size: 10,
    font,
    color: softText,
  });

  page.drawText("Bill to", {
    x: 60,
    y: 676,
    size: 12,
    font: bold,
    color: black,
  });
  page.drawText(model.customerName, {
    x: 60,
    y: 654,
    size: 18,
    font: bold,
    color: ink,
  });
  page.drawText(model.customerLine || "No extra contact details provided.", {
    x: 60,
    y: 636,
    size: 11,
    font,
    color: ink,
  });

  page.drawText("Items", {
    x: 60,
    y: 592,
    size: 12,
    font: bold,
    color: black,
  });

  page.drawRectangle({ x: 60, y: 566, width: 475, height: 28, color: black });
  page.drawText("Description", { x: 72, y: 576, size: 11, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Qty", { x: 310, y: 576, size: 11, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Unit", { x: 372, y: 576, size: 11, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Total", { x: 468, y: 576, size: 11, font: bold, color: rgb(1, 1, 1) });

  let rowY = 546;

  model.rows.forEach((row, index) => {
    if (index % 2 === 0) {
      page.drawRectangle({ x: 60, y: rowY - 6, width: 475, height: 24, color: rgb(1, 1, 1) });
    }

    page.drawText(row.description, { x: 72, y: rowY, size: 11, font, color: ink });
    page.drawText(row.quantity, { x: 310, y: rowY, size: 11, font, color: ink });
    page.drawText(row.unitPrice, { x: 372, y: rowY, size: 11, font, color: ink });
    page.drawText(row.total, { x: 455, y: rowY, size: 11, font: bold, color: ink });
    rowY -= 28;
  });

  page.drawRectangle({ x: 350, y: 174, width: 185, height: 150, color: rgb(1, 1, 1) });
  page.drawRectangle({ x: 350, y: 174, width: 185, height: 36, color: black });
  page.drawText("Total summary", { x: 364, y: 187, size: 12, font: bold, color: rgb(1, 1, 1) });

  const totalRows = [
    ["Subtotal", model.totals.subtotal],
    ["Discount", model.totals.discount],
    ["Tax", model.totals.tax],
    ["Grand total", model.totals.grandTotal],
  ];

  let totalY = 288;

  totalRows.forEach(([label, value], index) => {
    page.drawText(label, {
      x: 364,
      y: totalY,
      size: index === totalRows.length - 1 ? 12 : 11,
      font: index === totalRows.length - 1 ? bold : font,
      color: ink,
    });
    page.drawText(value, {
      x: 450,
      y: totalY,
      size: index === totalRows.length - 1 ? 12 : 11,
      font: index === totalRows.length - 1 ? bold : font,
      color: ink,
    });
    totalY -= 26;
  });

  if (model.notes) {
    page.drawText("Notes", {
      x: 60,
      y: 214,
      size: 12,
      font: bold,
      color: black,
    });
    page.drawText(model.notes, {
      x: 60,
      y: 190,
      size: 11,
      font,
      color: ink,
      maxWidth: 250,
      lineHeight: 14,
    });
  }

  page.drawText(input.business.address || "Made with SimpleInvoice", {
    x: 60,
    y: 88,
    size: 10,
    font,
    color: footerText,
  });

  return pdfDoc.save();
}
