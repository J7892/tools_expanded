// LocalKit Offline Service Worker (zero external runtime)
const CACHE_NAME = "localkit-v1796227395653";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./assets/PDFButton-DDJwKqIY.js",
  "./assets/_commonjsHelpers-CqkleIqs.js",
  "./assets/arrow-left-6aO62l7C.js",
  "./assets/arrow-up-DZAtXs-F.js",
  "./assets/aspect-ratio-Qe3YC6cd.js",
  "./assets/audio-B-lK1D2J.js",
  "./assets/audio-inspector-D1p0JYwa.js",
  "./assets/audio-joiner-DZCGkNNs.js",
  "./assets/audio-spectrogram-BpDBo--z.js",
  "./assets/audio-tools-B6cSEoi6.js",
  "./assets/audio-trimmer-BDujFkSr.js",
  "./assets/background-remover-DaunsPl9.js",
  "./assets/barcode-generator-DqfH8lkq.js",
  "./assets/batch-images-drEatGG1.js",
  "./assets/batch-rename-BcOARDRf.js",
  "./assets/cagr-calculator-wXn0HJ43.js",
  "./assets/case-converter-x-8BLTEL.js",
  "./assets/chevron-right-Cgeauawn.js",
  "./assets/clamp-generator-BX_LV37H.js",
  "./assets/color-DiRpjtdE.js",
  "./assets/color-blindness-simulator-pXM4yel4.js",
  "./assets/color-extractor-CybJgMGR.js",
  "./assets/color-tools-Bh5pF6eS.js",
  "./assets/compound-interest-Bi-dXI0c.js",
  "./assets/contact-sheet-BrRYSx9M.js",
  "./assets/contrast-checker-Cn-86da4.js",
  "./assets/css-generator--s_wUR5A.js",
  "./assets/css-shadow-DglLl0X2.js",
  "./assets/csv-CoMt09bM.js",
  "./assets/csv-convert-BaOWRwfy.js",
  "./assets/csv-studio-D8YQT9z6.js",
  "./assets/date-difference-Bd660BTw.js",
  "./assets/date-tools-2azWEiRp.js",
  "./assets/design-BuLBV9Zv.js",
  "./assets/discount-calculator-WC9g-N-H.js",
  "./assets/download-DU1pmsWW.js",
  "./assets/dpi-calculator-CC0d-5vp.js",
  "./assets/duplicate-files-M5hP0Qkj.js",
  "./assets/fancy-text-Be36iJKI.js",
  "./assets/favicon-generator--1r4k68M.js",
  "./assets/file-compare-TMZlbiLJ.js",
  "./assets/file-inspector-Mm7UqS_l.js",
  "./assets/file-size-analyzer-ByZ0coXC.js",
  "./assets/find-replace-BKzAM1dS.js",
  "./assets/font-inspector-CbNGqdzN.js",
  "./assets/font-pairing-D3WepMil.js",
  "./assets/formula-calculator-DCe7qq30.js",
  "./assets/gif-frames-BUHrBP-N.js",
  "./assets/gif-maker-DhtKxcoS.js",
  "./assets/gradient-generator-C3wt-ees.js",
  "./assets/hex-viewer-D-nkBeaT.js",
  "./assets/ico-gif-DtVj3vPw.js",
  "./assets/image-F5Be2NI8.js",
  "./assets/image-ascii-CkBoRngH.js",
  "./assets/image-caption-C_oZGzVN.js",
  "./assets/image-combine-RnNdqetS.js",
  "./assets/image-compare-DoBlw-ps.js",
  "./assets/image-compress-BklFJ2Vd.js",
  "./assets/image-convert-Chq2BoHI.js",
  "./assets/image-effects-CNfO3_Zy.js",
  "./assets/image-metadata-Bq79Oz17.js",
  "./assets/image-palette-5eRR5d8C.js",
  "./assets/image-redact-CdHyLmE8.js",
  "./assets/image-resize-BgvrfbKY.js",
  "./assets/image-split-D8Qav6Qf.js",
  "./assets/image-transform-3w094Rgl.js",
  "./assets/image-viewer-B8ey9UCD.js",
  "./assets/image-watermark-lFKF2M8l.js",
  "./assets/images-to-pdf-Cri0fmX3.js",
  "./assets/index-CsO0lVsK.css",
  "./assets/index-D0jWj4bO.js",
  "./assets/json-csv-C7R-NW8W.js",
  "./assets/json-studio-DzVcoLuu.js",
  "./assets/line-numbers-DXQ66c3N.js",
  "./assets/loan-calculator-xkhu6ymn.js",
  "./assets/lorem-ipsum-D7FMUvQq.js",
  "./assets/markdown-editor-CSfSQM49.js",
  "./assets/markdown-p0YFA4Iy.js",
  "./assets/markdown-tools-DXljuXDC.js",
  "./assets/marked.esm-B3wrdnkC.js",
  "./assets/number-tools-j1lUWbiL.js",
  "./assets/office-to-pdf-BtcXhs8M.js",
  "./assets/pattern-generator-CwlPY2Qg.js",
  "./assets/pdf-BeorJAUn.js",
  "./assets/pdf-advanced-nmFFQBMB.js",
  "./assets/pdf-compare-Ba1Bsfy0.js",
  "./assets/pdf-compress-BGJeNsQc.js",
  "./assets/pdf-editor-DyCdfxMZ.js",
  "./assets/pdf-flatten-wRV5f483.js",
  "./assets/pdf-images-B1qcSMbI.js",
  "./assets/pdf-inspector-zTXxXnmo.js",
  "./assets/pdf-layout-CxHCvqTF.js",
  "./assets/pdf-merge-DmdX7UWV.js",
  "./assets/pdf-page-numbers-BB-WW98Q.js",
  "./assets/pdf-password-D83Jkwxv.js",
  "./assets/pdf-present-LOg7VQFx.js",
  "./assets/pdf-redact-CSjwhnr0.js",
  "./assets/pdf-split-C_79hn1e.js",
  "./assets/pdf-stamp-Cajy5ayh.js",
  "./assets/pdf-structure-PYZ1nd8j.js",
  "./assets/pdf-studio-BAP3xCy2.js",
  "./assets/pdf-text-stats-K2Pp1UQx.js",
  "./assets/pdf-to-images-MxWJJuIB.js",
  "./assets/pdf-to-text-EV8QXNec.js",
  "./assets/pdf-viewer-CrA0GOnf.js",
  "./assets/pdf-watermark-D-kW9-sa.js",
  "./assets/pdf.worker.min-yatZIOMy.mjs",
  "./assets/percentage-calculator-CVos5Xxn.js",
  "./assets/photo-editor-DSrVlp71.js",
  "./assets/placeholder-image-BXaerG_W.js",
  "./assets/play-ByYzEZ1J.js",
  "./assets/plus-BOaEzL8m.js",
  "./assets/purify.es-jrdnDmh2.js",
  "./assets/qr-generator-BhVIjhXI.js",
  "./assets/qr-scanner-DnIjyxGG.js",
  "./assets/random-generator-BDV6j9Ez.js",
  "./assets/ratio-calculator-VnlXuSYI.js",
  "./assets/recorder-BF2HqziW.js",
  "./assets/rotate-cw-CdY8HROx.js",
  "./assets/scientific-calculator-DzYw8dSK.js",
  "./assets/screenshot-studio-CNBA50eo.js",
  "./assets/slug-generator-COhymxU0.js",
  "./assets/spacing-calculator-_yrPdeWJ.js",
  "./assets/sprite-sheet-Cqwm0py6.js",
  "./assets/square-BlNzPyKK.js",
  "./assets/statistics-calculator-BoHn4hjC.js",
  "./assets/svg-tools-BccCpHug.js",
  "./assets/text-analyzer-Bua3anN9.js",
  "./assets/text-cleaner-CnYMUaF7.js",
  "./assets/text-engines-C7utb_Id.js",
  "./assets/text-repeats-DcbauEKn.js",
  "./assets/text-to-pdf-BajCxMK7.js",
  "./assets/time-calculator-vebCuWD5.js",
  "./assets/timer-BCv0Wcwn.js",
  "./assets/timezone-converter-CaMhP21Y.js",
  "./assets/tip-calculator-CW6A0_Hy.js",
  "./assets/tone-generator-DuojfaOF.js",
  "./assets/trash-2-DqedXHJe.js",
  "./assets/type-scale-CakdB7Aq.js",
  "./assets/unit-converter-BUc_o56Z.js",
  "./assets/video-editor-B8ycuTTh.js",
  "./assets/video-frames-CrpLHIMW.js",
  "./assets/video-to-gif-C8kNujRw.js",
  "./assets/whitespace-visualizer-VeY1QdJ4.js",
  "./assets/zip-tool-EvLJS6AC.js",
  "./assets/zoom-out-BKBhQxPu.js",
  "./icon.svg",
  "./manifest.webmanifest",
  "./theme-init.js"
];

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
