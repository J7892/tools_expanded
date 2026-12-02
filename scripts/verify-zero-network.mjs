#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const swPath = path.join(distDir, 'sw.js');
const manifestPath = path.join(distDir, 'manifest.webmanifest');

let failed = false;
function assert(cond, msg) {
  if (cond) {
    console.log(`  [PASS] ${msg}`);
  } else {
    console.error(`  [FAIL] ${msg}`);
    failed = true;
  }
}

console.log('Zero-Network & Offline Build Audit (dist/):');

assert(fs.existsSync(indexHtmlPath), 'dist/index.html exists');
assert(fs.existsSync(swPath), 'dist/sw.js Service Worker generated (fixes offline caching)');
assert(fs.existsSync(manifestPath), 'dist/manifest.webmanifest generated');

if (fs.existsSync(indexHtmlPath)) {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  assert(
    html.includes('http-equiv="Content-Security-Policy"'),
    'CSP meta tag injected into dist/index.html'
  );
  assert(html.includes("connect-src 'none'"), "CSP enforces connect-src 'none'");
  assert(html.includes("form-action 'none'"), "CSP enforces form-action 'none'");
  assert(html.includes("script-src 'self'"), "CSP enforces script-src 'self' (no unsafe-inline scripts)");
  assert(
    !/<(script|link)[^>]+https?:\/\//i.test(html),
    'Zero external http(s) <script> or <link> tags in dist/index.html'
  );
  assert(
    !/umami|google-analytics|gtag|plausible|posthog|mixpanel/i.test(html),
    'Zero analytics trackers in dist/index.html'
  );
}

// Check our own app chunks (excluding vendor pdfjs-dist / pdf-lib reference strings) for forbidden telemetry domains
const assetsDir = path.join(distDir, 'assets');
if (fs.existsSync(assetsDir)) {
  const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js') || f.endsWith('.mjs'));
  let telemetryHits = 0;
  for (const file of jsFiles) {
    const content = fs.readFileSync(path.join(assetsDir, file), 'utf8');
    if (/umami|googletagmanager|google-analytics|plausible\.io|posthog|sentry\.io/i.test(content)) {
      console.error(`  [FAIL] Potential telemetry reference found in dist/assets/${file}`);
      telemetryHits++;
      failed = true;
    }
  }
  assert(telemetryHits === 0, `Scanned ${jsFiles.length} built JS bundles: zero telemetry endpoints`);
}

if (failed) {
  process.exit(1);
}
console.log('\nAll zero-network & offline checks passed.');
