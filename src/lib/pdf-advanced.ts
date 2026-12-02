import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { unzipSync } from 'fflate';
import { loadPdfJsDocument } from './pdf';

export function hexToPdfRgb(hex: string) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return rgb(
    Number.isFinite(r) ? r : 0,
    Number.isFinite(g) ? g : 0,
    Number.isFinite(b) ? b : 0
  );
}

/**
 * Strips non-WinAnsi characters safely so StandardFonts in pdf-lib never throw on Unicode glyphs.
 */
export function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x09\x0a\x0d\x20-\x7e\xa0-\xff]/g, '?');
}

export async function extractPdfPagesText(bytes: Uint8Array): Promise<string[]> {
  const doc = await loadPdfJsDocument(bytes);
  const pages: string[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      let pageText = '';
      let lastY: number | null = null;
      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          pageText += '\n';
        } else if (pageText && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
          pageText += ' ';
        }
        pageText += item.str;
        lastY = y;
      }
      pages.push(pageText.trim());
    }
  } finally {
    await doc.destroy();
  }
  return pages;
}

export async function textToPdfBytes(
  sections: Array<{ title?: string; body: string }>,
  opts: {
    pageSize: 'a4' | 'letter';
    fontFamily: 'helvetica' | 'times' | 'courier';
    fontSize: number;
    margin: number;
    pageNumbers?: boolean;
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontMap = {
    helvetica: [StandardFonts.Helvetica, StandardFonts.HelveticaBold],
    times: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold],
    courier: [StandardFonts.Courier, StandardFonts.CourierBold],
  } as const;

  const font = await doc.embedFont(fontMap[opts.fontFamily][0]);
  const boldFont = await doc.embedFont(fontMap[opts.fontFamily][1]);
  const [pageW, pageH] = opts.pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
  const maxWidth = Math.max(100, pageW - opts.margin * 2);
  const lineH = opts.fontSize * 1.45;

  const wrapLine = (line: string, usedFont: typeof font, size: number): string[] => {
    const clean = sanitizeWinAnsi(line);
    if (!clean.trim()) return [''];
    const words = clean.split(/\s+/);
    const out: string[] = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (usedFont.widthOfTextAtSize(test, size) <= maxWidth) {
        current = test;
      } else {
        if (current) out.push(current);
        current = w;
      }
    }
    if (current) out.push(current);
    return out;
  };

  for (let sIdx = 0; sIdx < sections.length; sIdx++) {
    const sec = sections[sIdx];
    let page = doc.addPage([pageW, pageH]);
    let y = pageH - opts.margin;

    if (sec.title) {
      const titleSize = opts.fontSize + 5;
      for (const line of wrapLine(sec.title, boldFont, titleSize)) {
        if (y - titleSize < opts.margin) {
          page = doc.addPage([pageW, pageH]);
          y = pageH - opts.margin;
        }
        page.drawText(line, { x: opts.margin, y: y - titleSize, size: titleSize, font: boldFont, color: rgb(0.06, 0.09, 0.16) });
        y -= titleSize * 1.5;
      }
      y -= 6;
    }

    for (const rawLine of sec.body.split(/\r?\n/)) {
      const wrapped = wrapLine(rawLine, font, opts.fontSize);
      for (const line of wrapped) {
        if (y - lineH < opts.margin) {
          page = doc.addPage([pageW, pageH]);
          y = pageH - opts.margin;
        }
        if (line) {
          page.drawText(line, { x: opts.margin, y: y - opts.fontSize, size: opts.fontSize, font, color: rgb(0.1, 0.13, 0.18) });
        }
        y -= lineH;
      }
    }
  }

  if (opts.pageNumbers) {
    const total = doc.getPageCount();
    doc.getPages().forEach((p, idx) => {
      const lbl = `${idx + 1} / ${total}`;
      const w = font.widthOfTextAtSize(lbl, 9);
      p.drawText(lbl, { x: (pageW - w) / 2, y: 20, size: 9, font, color: rgb(0.45, 0.5, 0.58) });
    });
  }

  return doc.save();
}

/**
 * Parses .docx or .pptx ZIP XML completely locally via fflate + regex/DOM text extraction.
 */
export function extractOfficeSections(
  bytes: Uint8Array,
  kind: 'docx' | 'pptx'
): Array<{ title?: string; body: string }> {
  const files = unzipSync(bytes);
  const decode = (u8: Uint8Array) => new TextDecoder('utf-8', { fatal: false }).decode(u8);
  const unescapeXml = (s: string) =>
    s
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");

  if (kind === 'docx') {
    const xmlBytes = files['word/document.xml'];
    if (!xmlBytes) throw new Error('Invalid DOCX: missing word/document.xml');
    const xml = decode(xmlBytes);
    const paraMatches = xml.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) ?? [];
    const lines = paraMatches
      .map((p) => {
        const texts = Array.from(p.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)).map((m) =>
          unescapeXml(m[1])
        );
        return texts.join('');
      })
      .filter((l) => l.length > 0);
    return [{ body: lines.join('\n\n') || '(No text content found in DOCX)' }];
  }

  // PPTX: sort ppt/slides/slide1.xml, slide2.xml, ...
  const slideKeys = Object.keys(files)
    .filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k))
    .sort((a, b) => {
      const na = parseInt(a.match(/\d+/)?.[0] ?? '0', 10);
      const nb = parseInt(b.match(/\d+/)?.[0] ?? '0', 10);
      return na - nb;
    });
  if (slideKeys.length === 0) throw new Error('Invalid PPTX: no slides found');

  return slideKeys.map((key, idx) => {
    const xml = decode(files[key]);
    const paras = xml.match(/<a:p[\s>][\s\S]*?<\/a:p>/g) ?? [];
    const lines = paras
      .map((p) =>
        Array.from(p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g))
          .map((m) => unescapeXml(m[1]))
          .join('')
      )
      .filter((l) => l.trim().length > 0);
    return {
      title: `Slide ${idx + 1}`,
      body: lines.join('\n\n') || '(Empty slide)',
    };
  });
}

export async function applyPdfWatermark(
  bytes: Uint8Array,
  opts: { text: string; fontSize: number; opacity: number; angle: number; color: string; tiled: boolean }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const color = hexToPdfRgb(opts.color);
  const safeText = sanitizeWinAnsi(opts.text || 'WATERMARK');

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textW = font.widthOfTextAtSize(safeText, opts.fontSize);

    if (opts.tiled) {
      const stepX = Math.max(160, textW + 90);
      const stepY = Math.max(120, opts.fontSize * 4);
      for (let y = 40; y < height + 80; y += stepY) {
        for (let x = -40; x < width + 80; x += stepX) {
          page.drawText(safeText, {
            x,
            y,
            size: opts.fontSize,
            font,
            color,
            opacity: opts.opacity,
            rotate: degrees(opts.angle),
          });
        }
      }
    } else {
      page.drawText(safeText, {
        x: Math.max(20, (width - textW * Math.cos((opts.angle * Math.PI) / 180)) / 2),
        y: height / 2,
        size: opts.fontSize,
        font,
        color,
        opacity: opts.opacity,
        rotate: degrees(opts.angle),
      });
    }
  }
  return doc.save();
}

export async function applyPdfPageNumbers(
  bytes: Uint8Array,
  opts: {
    template: string;
    position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
    startNum: number;
    skipFirst: boolean;
    fontSize: number;
    margin: number;
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;

  pages.forEach((page, idx) => {
    if (opts.skipFirst && idx === 0) return;
    const { width, height } = page.getSize();
    const num = opts.startNum + idx;
    const label = sanitizeWinAnsi(
      opts.template.replace(/\{n\}/g, String(num)).replace(/\{total\}/g, String(total + opts.startNum - 1))
    );
    const tw = font.widthOfTextAtSize(label, opts.fontSize);
    const isTop = opts.position.startsWith('top');
    const y = isTop ? height - opts.margin - opts.fontSize : opts.margin;
    let x = (width - tw) / 2;
    if (opts.position.endsWith('left')) x = opts.margin;
    else if (opts.position.endsWith('right')) x = width - opts.margin - tw;

    page.drawText(label, { x, y, size: opts.fontSize, font, color: rgb(0.25, 0.3, 0.38) });
  });

  return doc.save();
}

export async function buildPdfLayout(
  bytes: Uint8Array,
  opts: {
    mode: '2-up' | '4-up' | 'resize-a4' | 'resize-letter' | 'margins' | 'crop';
    marginPt: number;
    cropPct: number;
  }
): Promise<Uint8Array> {
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const srcPages = src.getPages();

  if (opts.mode === 'crop') {
    const copied = await out.copyPages(src, src.getPageIndices());
    for (const p of copied) {
      const { width, height } = p.getSize();
      const dx = (width * opts.cropPct) / 100;
      const dy = (height * opts.cropPct) / 100;
      p.setCropBox(dx, dy, Math.max(20, width - dx * 2), Math.max(20, height - dy * 2));
      out.addPage(p);
    }
    return out.save();
  }

  const embedded = await out.embedPages(srcPages);

  if (opts.mode === 'resize-a4' || opts.mode === 'resize-letter' || opts.mode === 'margins') {
    for (const ep of embedded) {
      const [pw, ph] =
        opts.mode === 'resize-a4'
          ? [595.28, 841.89]
          : opts.mode === 'resize-letter'
            ? [612, 792]
            : [ep.width + opts.marginPt * 2, ep.height + opts.marginPt * 2];
      const page = out.addPage([pw, ph]);
      const availW = Math.max(10, pw - opts.marginPt * 2);
      const availH = Math.max(10, ph - opts.marginPt * 2);
      const scale = Math.min(availW / ep.width, availH / ep.height);
      const dw = ep.width * scale;
      const dh = ep.height * scale;
      page.drawPage(ep, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
    }
    return out.save();
  }

  // 2-up (landscape A4) or 4-up (portrait A4)
  const is2Up = opts.mode === '2-up';
  const [sheetW, sheetH] = is2Up ? [841.89, 595.28] : [595.28, 841.89];
  const cols = 2;
  const rows = is2Up ? 1 : 2;
  const perSheet = cols * rows;
  const pad = opts.marginPt;
  const cellW = (sheetW - pad * (cols + 1)) / cols;
  const cellH = (sheetH - pad * (rows + 1)) / rows;

  for (let i = 0; i < embedded.length; i += perSheet) {
    const sheet = out.addPage([sheetW, sheetH]);
    for (let slot = 0; slot < perSheet && i + slot < embedded.length; slot++) {
      const ep = embedded[i + slot];
      const col = slot % cols;
      const row = Math.floor(slot / cols);
      const scale = Math.min(cellW / ep.width, cellH / ep.height);
      const dw = ep.width * scale;
      const dh = ep.height * scale;
      const cellX = pad + col * (cellW + pad);
      const cellY = sheetH - pad - (row + 1) * cellH - row * pad;
      sheet.drawPage(ep, {
        x: cellX + (cellW - dw) / 2,
        y: cellY + (cellH - dh) / 2,
        width: dw,
        height: dh,
      });
    }
  }
  return out.save();
}
