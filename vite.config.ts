import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Injects a strict browser-enforced Content-Security-Policy in production builds.
 * `connect-src 'none'` and `form-action 'none'` guarantee at the browser kernel level
 * that fetch(), XHR, WebSocket, EventSource, sendBeacon, and form posts are blocked.
 */
function strictZeroNetworkCsp(): Plugin {
  const csp = [
    "default-src 'self'",
    "connect-src 'none'",
    "form-action 'none'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob: data:",
    "font-src 'self' data:",
    "worker-src 'self' blob:",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "object-src 'none'",
    "base-uri 'none'",
  ].join('; ');

  return {
    name: 'strict-zero-network-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<!--CSP_PLACEHOLDER-->',
        `<meta http-equiv="Content-Security-Policy" content="${csp}" />`
      );
    },
  };
}

/**
 * Generates a clean, auditable offline-first Service Worker (`dist/sw.js`) and PWA manifest
 * precaching every built asset so 100% of tools work offline with zero external runtime.
 */
function offlinePwaPlugin(): Plugin {
  return {
    name: 'offline-pwa-sw',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      const manifest = {
        name: 'LocalKit — Private Offline Toolbox',
        short_name: 'LocalKit',
        description:
          'Zero-upload, browser-sandboxed local tools for images, PDFs, data, text, files, design, media, and utilities.',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#0f172a',
        background_color: '#ffffff',
        icons: [{ src: './icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      };
      fs.writeFileSync(
        path.join(distDir, 'manifest.webmanifest'),
        JSON.stringify(manifest, null, 2)
      );

      const precache: string[] = ['./', './index.html'];
      const walk = (dir: string, rel = '') => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const nextRel = rel ? `${rel}/${entry.name}` : entry.name;
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full, nextRel);
          } else if (entry.name !== 'sw.js' && !entry.name.startsWith('.')) {
            precache.push(`./${nextRel}`);
          }
        }
      };
      walk(distDir);

      const cacheVersion = `localkit-v${Date.now()}`;
      const swSource = `// LocalKit Offline Service Worker (zero external runtime)
const CACHE_NAME = ${JSON.stringify(cacheVersion)};
const PRECACHE_URLS = ${JSON.stringify(Array.from(new Set(precache)), null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return resp;
      });
    })
  );
});
`;
      fs.writeFileSync(path.join(distDir, 'sw.js'), swSource);
      console.log(`Offline PWA: precached ${precache.length} assets into dist/sw.js`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), strictZeroNetworkCsp(), offlinePwaPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
