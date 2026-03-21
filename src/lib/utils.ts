import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function createInvoiceNumber() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const suffix = String(now.getTime()).slice(-4);
  return `INV-${stamp}-${suffix}`;
}

export function makePdfFileName(invoiceNumber: string) {
  return `${invoiceNumber.toLowerCase()}.pdf`;
}

export async function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

function isAppleMobileBrowser() {
  if (typeof navigator === "undefined") {
    return false;
  }

  const userAgent = navigator.userAgent;
  const platform = navigator.platform;
  const hasTouchMac = platform === "MacIntel" && navigator.maxTouchPoints > 1;

  return /iPad|iPhone|iPod/.test(userAgent) || hasTouchMac;
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not prepare the PDF preview."));
    reader.readAsDataURL(blob);
  });
}

export function shouldOpenPdfInWindow() {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return false;
  }

  return isAppleMobileBrowser() || window.matchMedia("(display-mode: standalone)").matches;
}

export function openPendingWindow() {
  if (typeof window === "undefined") {
    return null;
  }

  const pendingWindow = window.open("", "_blank");

  if (!pendingWindow) {
    return null;
  }

  pendingWindow.document.title = "Preparing invoice...";
  pendingWindow.document.body.style.margin = "0";
  pendingWindow.document.body.style.fontFamily = "sans-serif";
  pendingWindow.document.body.style.background = "#f2f2f2";
  pendingWindow.document.body.style.color = "#111111";
  pendingWindow.document.body.style.display = "grid";
  pendingWindow.document.body.style.placeItems = "center";
  pendingWindow.document.body.innerHTML =
    "<div style='padding:24px;text-align:center;font-size:16px;'>Preparing your invoice PDF...</div>";

  return pendingWindow;
}

export async function downloadBlob(
  blob: Blob,
  fileName: string,
  options?: {
    pendingWindow?: Window | null;
  },
) {
  const url = URL.createObjectURL(blob);
  const revokeUrl = () => {
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60_000);
  };

  if (shouldOpenPdfInWindow()) {
    const pendingWindow = options?.pendingWindow ?? openPendingWindow();

    if (pendingWindow) {
      const dataUrl = await blobToDataUrl(blob);
      pendingWindow.location.replace(dataUrl);
    } else {
      window.location.assign(url);
    }

    revokeUrl();
    return "open" as const;
  }

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  revokeUrl();

  return "download" as const;
}

export function buildWhatsappShareUrl(message: string) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function dataUrlToUint8Array(dataUrl: string) {
  const [, meta, base64] = dataUrl.match(/^data:(.*?);base64,(.*)$/) ?? [];

  if (!meta || !base64) {
    throw new Error("Logo data URL is invalid.");
  }

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return { bytes, mimeType: meta };
}
