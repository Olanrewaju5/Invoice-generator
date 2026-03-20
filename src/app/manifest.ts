import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SimpleInvoice",
    short_name: "Invoice",
    description: "Create branded invoices fast, even with a simple phone.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f2f2",
    theme_color: "#0a0a0a",
    lang: "en",
    icons: [
      {
        src: "/icon.svg",
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
  };
}
