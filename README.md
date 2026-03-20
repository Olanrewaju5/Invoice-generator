# SimpleInvoice

SimpleInvoice is a mobile-first invoice generator for low-literacy SME owners. The MVP is local-first, works offline after the first load, and helps users move from business setup to PDF sharing in a few guided steps.

## What is included

- Business setup with logo, contact details, and default currency
- Guided invoice wizard for customer, items, pricing, and preview
- IndexedDB persistence through Dexie with auto-save on every step
- PDF export with one production-ready invoice template
- Web Share API plus WhatsApp-friendly fallback sharing
- PWA manifest and service worker foundation
- Unit, component, and end-to-end test scaffolding

## Commands

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
```

If `pnpm` is not installed globally on your machine, use `npx pnpm@latest <command>`.

## Project shape

- `src/app`: App Router routes and page wrappers
- `src/components`: form, layout, and feature UI
- `src/lib`: domain types, stores, services, validation, and PDF rendering
- `public/sw.js`: service worker used for app-shell caching

## Notes

- Firebase is intentionally not wired in this scaffold. Repository boundaries are in place so sync can be added later.
- The current MVP ships with a single `classic` invoice template, but the template registry is ready for expansion.
