# LocalKit (`tools_expanded`)

A private, offline-first, zero-upload local toolbox containing **118 tools across 8 categories** (Images, PDF, Data, Text, Files, Design, Media, and Utilities) built with **Vite 6 + React 19 + TypeScript + Tailwind CSS v4**.

## Zero-Trust Guarantees
- **Browser-Enforced Zero Network (`connect-src 'none'`):** Production builds inject a strict Content-Security-Policy (`connect-src 'none'; form-action 'none'; script-src 'self'; object-src 'none'`) directly into `dist/index.html`, blocking `fetch()`, `XHR`, `WebSocket`, `EventSource`, and `sendBeacon()` at the browser kernel level.
- **Zero Analytics / Zero External Assets:** Every font, icon, script, and PDF.js Web Worker is bundled locally.
- **Full Offline PWA:** Generates a zero-dependency precaching Service Worker (`dist/sw.js`) caching every built app and tool chunk for 100% offline use.
- **RAM-Only File Processing:** Files are handed between the Universal Dropzone and tools in memory only—nothing is saved to `IndexedDB`.

## Quick Start

```bash
npm install
npm run dev              # Local dev server (HMR)
npm run test             # Run core engine unit tests (Vitest)
npm run build            # Typecheck + production build with strict CSP & offline SW
npm run audit:zero-net   # Verify CSP, Service Worker, and zero external scripts in dist/
npm run preview          # Preview the production CSP-enforced build locally
```

## Adding Your Own Custom Tool

Tools are auto-discovered from `src/tools/<category>/<tool-id>/meta.ts`. Scaffold a new tool in one command:

```bash
npm run new-tool custom/my-tool
```

Then edit `src/tools/custom/my-tool/meta.ts` and `src/tools/custom/my-tool/index.tsx`—it automatically appears in the sidebar, home grid, Settings visibility list, and `Cmd+K` search.
