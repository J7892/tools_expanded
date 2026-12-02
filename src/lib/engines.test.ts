import { describe, expect, it } from 'vitest';
import { sniffBytes } from './file-sniff';
import { extractImageMetadata, stripMetadataLossless } from './image';
import { parseCsv, profileTable, serializeCsv, csvToJsonObjects, jsonArrayToTable } from './csv';
import { applyTextClean, convertCase, analyzeText } from './text-engines';
import { hexToRgb, rgbToHex, rgbToHsl, rgbToOklch, contrastRatio } from './color';
import { convertUnit } from './units';
import { parsePageRanges, mergePdfBytes } from './pdf';
import { PDFDocument } from 'pdf-lib';
import { tableToHtml, tableToMarkdown, tableToSqlInsert, tableToYaml } from './csv-export';
import { computeDescriptiveStats, computeLinearRegression } from './stats';
import { extractMarkdownToc, slugify } from './markdown';
import { FANCY_STYLES } from './fancy-text';
import { buildIcoFromPngs, encodeAnimatedGif } from './ico-gif';
import { extractDominantColors, removeBackgroundPixels, rgbaToAscii } from './image-palette';
import {
  applyPdfPageNumbers,
  applyPdfWatermark,
  buildPdfLayout,
  extractOfficeSections,
  textToPdfBytes,
} from './pdf-advanced';
import { zipSync } from 'fflate';
import {
  apcaContrast,
  computeFluidClamp,
  optimizeSvg,
  simulateCvdRgb,
  svgToReactJsx,
} from './design';
import {
  encodeWavPcm,
  fftMagnitudes,
  freqToNoteName,
  joinAudioBuffers,
  normalizeChannels,
  reverseChannels,
} from './audio';
import { computeEan13CheckDigit, encodeBarcodeBits, renderBarcodeSvg } from './barcode';
import { evaluateMathExpression } from './math-expr';
import { FORMULAS } from './formulas';

describe('file-sniff (magic bytes)', () => {
  it('detects PNG, JPEG, PDF, and ZIP from magic bytes even with wrong filename', () => {
    expect(sniffBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'fake.txt').format).toBe('PNG');
    expect(sniffBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), 'fake.bin').format).toBe('JPEG');
    expect(sniffBytes(new TextEncoder().encode('%PDF-1.7\n'), 'doc.bin').format).toBe('PDF');
    expect(sniffBytes(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), 'pack.dat').format).toBe('ZIP');
  });
});

describe('image metadata extraction & lossless stripping', () => {
  it('strips PNG tEXt metadata chunks losslessly while preserving PNG signature and IEND', () => {
    // Minimal synthetic PNG: sig + tEXt chunk("Author\0Alice") + IEND chunk
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const textData = Array.from(new TextEncoder().encode('Author\0Alice'));
    const textChunk = [
      0, 0, 0, textData.length,
      0x74, 0x45, 0x58, 0x74, // tEXt
      ...textData,
      0, 0, 0, 0, // dummy CRC
    ];
    const iend = [0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82];
    const png = new Uint8Array([...sig, ...textChunk, ...iend]);

    const entries = extractImageMetadata(png);
    expect(entries).toEqual([{ group: 'PNG', tag: 'Author', value: 'Alice' }]);

    const stripped = stripMetadataLossless(png);
    expect(stripped).not.toBeNull();
    expect(stripped!.removedSegments).toBe(1);
    expect(extractImageMetadata(stripped!.bytes)).toEqual([]);
    expect(stripped!.bytes.length).toBe(sig.length + iend.length);
  });
});

describe('pdf helpers', () => {
  it('parses human page ranges cleanly', () => {
    expect(parsePageRanges('1-3, 5, 8-10', 9)).toEqual([0, 1, 2, 4, 7, 8]);
  });

  it('merges two PDF documents locally via pdf-lib', async () => {
    const a = await PDFDocument.create();
    a.addPage([200, 200]);
    const b = await PDFDocument.create();
    b.addPage([200, 200]);
    b.addPage([200, 200]);
    const mergedBytes = await mergePdfBytes([await a.save(), await b.save()]);
    const mergedDoc = await PDFDocument.load(mergedBytes);
    expect(mergedDoc.getPageCount()).toBe(3);
  });
});

describe('csv & json conversion', () => {
  it('parses quoted RFC-4180 CSV, profiles columns, and round-trips with JSON', () => {
    const raw = 'name,score,note\n"Alice, A.",95,"Hello ""world"""\nBob,85,';
    const table = parseCsv(raw);
    expect(table.headers).toEqual(['name', 'score', 'note']);
    expect(table.rows[0]).toEqual(['Alice, A.', '95', 'Hello "world"']);

    const prof = profileTable(table);
    expect(prof[1].inferredType).toBe('number');
    expect(prof[1].mean).toBe(90);
    expect(prof[2].missing).toBe(1);

    const objs = csvToJsonObjects(table);
    expect(objs[0].score).toBe(95);
    const back = jsonArrayToTable(objs);
    expect(serializeCsv(back.headers, back.rows)).toContain('"Alice, A."');
  });
});

describe('text engines', () => {
  it('cleans duplicates, sorts, and extracts emails/URLs', () => {
    expect(applyTextClean('b\na\nb\n', 'remove-duplicates')).toBe('b\na\n');
    expect(applyTextClean('contact a@b.com and https://local.test/x', 'extract-emails')).toBe('a@b.com');
    expect(applyTextClean('visit https://local.test/x now', 'extract-urls')).toBe('https://local.test/x');
  });

  it('converts naming cases accurately', () => {
    expect(convertCase('hello_world_test', 'camel')).toBe('helloWorldTest');
    expect(convertCase('helloWorldTest', 'snake')).toBe('hello_world_test');
    expect(convertCase('helloWorldTest', 'kebab')).toBe('hello-world-test');
    expect(convertCase('helloWorldTest', 'constant')).toBe('HELLO_WORLD_TEST');
  });

  it('analyzes text statistics', () => {
    const res = analyzeText('Hello world. Hello LocalKit!');
    expect(res.words).toBe(4);
    expect(res.uniqueWords).toBe(3);
    expect(res.sentences).toBe(2);
    expect(res.topWords[0]).toEqual({ word: 'hello', count: 2 });
  });
});

describe('color & unit math', () => {
  it('converts HEX, RGB, HSL, OKLCH and computes WCAG contrast', () => {
    const rgb = hexToRgb('#2563eb')!;
    expect(rgbToHex(rgb)).toBe('#2563eb');
    expect(rgbToHsl(rgb).h).toBe(221);
    expect(rgbToOklch(rgb).l).toBeGreaterThan(0.5);
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 1);
  });

  it('converts units across temperature, length, and data', () => {
    expect(convertUnit('temperature', 100, 'c', 'f')).toBeCloseTo(212, 5);
    expect(convertUnit('length', 1, 'km', 'm')).toBe(1000);
    expect(convertUnit('data', 1, 'KiB', 'B')).toBe(1024);
  });
});

describe('Phase 2 engines (CSV export, stats, markdown, unicode)', () => {
  it('exports parsed CSV to Markdown, HTML, SQL, and YAML', () => {
    const t = parseCsv("id,name\n1,O'Reilly\n2,Alice");
    expect(tableToMarkdown(t)).toContain('| id | name |');
    expect(tableToHtml(t)).toContain('<th>name</th>');
    expect(tableToSqlInsert(t, 'books')).toContain("'O''Reilly'");
    expect(tableToYaml(t)).toContain('- id: 1');
  });

  it('computes descriptive statistics and exact linear regression', () => {
    const st = computeDescriptiveStats([2, 4, 4, 4, 5, 5, 7, 9])!;
    expect(st.mean).toBe(5);
    expect(st.stdDevPop).toBeCloseTo(2, 5);
    expect(st.modes).toEqual([4]);

    const reg = computeLinearRegression([1, 2, 3, 4], [3, 5, 7, 9])!;
    expect(reg.slope).toBeCloseTo(2, 5);
    expect(reg.intercept).toBeCloseTo(1, 5);
    expect(reg.rSquared).toBeCloseTo(1, 5);
  });

  it('slugifies diacritics and extracts Markdown TOC headings skipping fenced code', () => {
    expect(slugify('Café & Tea: 2026!')).toBe('cafe-tea-2026');
    const toc = extractMarkdownToc('# Intro\n```md\n# Not a heading\n```\n## Usage');
    expect(toc.map((h) => h.slug)).toEqual(['intro', 'usage']);
  });

  it('transforms Unicode fancy text styles deterministically', () => {
    const bold = FANCY_STYLES.find((s) => s.id === 'bold')!;
    expect(bold.transform('Hi')).toBe('𝗛𝗶');
  });
});

describe('Phase 3 image engines (ICO, GIF89a, palette, flood-fill BG removal, ASCII)', () => {
  it('encodes multi-size ICO with valid ICONDIR header and magic bytes', () => {
    const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const ico = buildIcoFromPngs([
      { width: 16, height: 16, pngBytes: fakePng },
      { width: 32, height: 32, pngBytes: fakePng },
    ]);
    expect(sniffBytes(ico).format).toBe('ICO');
    expect(ico[4]).toBe(2); // 2 images
  });

  it('encodes a valid animated GIF89a binary with trailer', () => {
    const frame = new Uint8ClampedArray(4 * 4 * 4).fill(255);
    const gif = encodeAnimatedGif(4, 4, [{ rgba: frame, delayCs: 10 }, { rgba: frame, delayCs: 10 }]);
    expect(sniffBytes(gif).format).toBe('GIF');
    expect(gif[gif.length - 1]).toBe(0x3b);
  });

  it('extracts dominant colors and preserves enclosed white pixels on edge flood-fill', () => {
    // 5x5 image: white border, 3x3 black ring, 1x1 white center (2,2)
    const w = 5;
    const h = 5;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const isRing = x >= 1 && x <= 3 && y >= 1 && y <= 3 && !(x === 2 && y === 2);
        const v = isRing ? 0 : 255;
        rgba[i] = v;
        rgba[i + 1] = v;
        rgba[i + 2] = v;
        rgba[i + 3] = 255;
      }
    }
    const palette = extractDominantColors(rgba, 4);
    expect(palette.length).toBeGreaterThanOrEqual(2);
    expect(rgbaToAscii(rgba, w, h, { charset: 'ascii' }).split('\n')).toHaveLength(5);

    removeBackgroundPixels(rgba, w, h, {
      mode: 'solid-flood',
      targetRgb: { r: 255, g: 255, b: 255 },
      tolerance: 20,
      feather: 0,
    });
    expect(rgba[3]).toBe(0); // corner (0,0) made transparent
    expect(rgba[(2 * w + 2) * 4 + 3]).toBe(255); // enclosed center (2,2) stays opaque
  });
});

describe('Phase 4 PDF engines (text-to-pdf, watermark, numbering, 2-up layout, DOCX XML)', () => {
  it('generates PDFs from text, applies watermarks/numbers, and packs 4 pages into 2-up sheets', async () => {
    const basePdf = await textToPdfBytes(
      [
        { title: 'Sec 1', body: 'Hello LocalKit 1' },
        { title: 'Sec 2', body: 'Hello LocalKit 2' },
        { title: 'Sec 3', body: 'Hello LocalKit 3' },
        { title: 'Sec 4', body: 'Hello LocalKit 4' },
      ],
      { pageSize: 'a4', fontFamily: 'helvetica', fontSize: 12, margin: 48, pageNumbers: true }
    );
    expect(sniffBytes(basePdf).format).toBe('PDF');

    const wm = await applyPdfWatermark(basePdf, {
      text: 'DRAFT',
      fontSize: 36,
      opacity: 0.25,
      angle: 30,
      color: '#dc2626',
      tiled: false,
    });
    const numbered = await applyPdfPageNumbers(wm, {
      template: '{n}/{total}',
      position: 'bottom-right',
      startNum: 1,
      skipFirst: false,
      fontSize: 10,
      margin: 20,
    });
    const twoUp = await buildPdfLayout(numbered, { mode: '2-up', marginPt: 16, cropPct: 0 });
    const loaded = await PDFDocument.load(twoUp);
    expect(loaded.getPageCount()).toBe(2);
  });

  it('extracts paragraphs locally from a synthetic DOCX ZIP archive', () => {
    const xml = '<w:document><w:body><w:p><w:r><w:t>Hello &amp; Welcome</w:t></w:r></w:p><w:p><w:r><w:t>Second paragraph</w:t></w:r></w:p></w:body></w:document>';
    const docx = zipSync({ 'word/document.xml': new TextEncoder().encode(xml) });
    const sections = extractOfficeSections(docx, 'docx');
    expect(sections[0].body).toBe('Hello & Welcome\n\nSecond paragraph');
  });
});

describe('Phase 5 Design & Audio DSP engines', () => {
  it('computes APCA contrast, CVD simulation, SVG optimization/JSX, and fluid clamp()', () => {
    expect(apcaContrast({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeGreaterThan(100);
    const mono = simulateCvdRgb({ r: 200, g: 100, b: 50 }, 'achromatopsia');
    expect(mono.r).toBe(mono.g);
    expect(optimizeSvg('<!-- comment --><svg>  <rect />  </svg>')).toBe('<svg><rect /></svg>');
    expect(svgToReactJsx('<svg stroke-width="2"></svg>')).toContain('strokeWidth="2"');
    expect(computeFluidClamp({ minPx: 16, maxPx: 32, minVw: 400, maxVw: 1200 }).css).toContain('clamp(1rem,');
  });

  it('encodes valid WAV PCM, normalizes/reverses/joins audio, and detects FFT sine peak', () => {
    const sr = 8000;
    const n = 256;
    const tone = new Float32Array(n);
    // Exact bin 16 => 16 * 8000 / 256 = 500 Hz
    for (let i = 0; i < n; i++) tone[i] = 0.25 * Math.sin((2 * Math.PI * 16 * i) / n);

    const wav = encodeWavPcm([tone], sr, 16);
    expect(sniffBytes(wav).format).toBe('WAV');

    const norm = normalizeChannels([tone], 0);
    expect(Math.max(...Array.from(norm[0]).map(Math.abs))).toBeCloseTo(1, 2);

    const rev = reverseChannels([new Float32Array([1, 2, 3])]);
    expect(Array.from(rev[0])).toEqual([3, 2, 1]);

    const joined = joinAudioBuffers(
      [
        { channels: [new Float32Array([1, 1])], sampleRate: 1000 },
        { channels: [new Float32Array([2, 2])], sampleRate: 1000 },
      ],
      { gapSec: 0, crossfadeSec: 0 }
    );
    expect(Array.from(joined.channels[0])).toEqual([1, 1, 2, 2]);

    const mags = fftMagnitudes(tone);
    let peakBin = 0;
    for (let i = 1; i < mags.length; i++) if (mags[i] > mags[peakBin]) peakBin = i;
    expect(peakBin).toBe(16);
    expect(freqToNoteName(440)).toBe('A4');
  });
});

describe('Phase 6 Utilities engines (barcode, CSP-safe math parser, multi-formula workbench)', () => {
  it('encodes Code 128B, Code 39, and EAN-13 (95 modules + valid check digit) to SVG', () => {
    expect(computeEan13CheckDigit('400638133393')).toBe(1);
    const ean = encodeBarcodeBits('400638133393', 'ean13');
    expect(ean.label).toBe('4006381333931');
    expect(ean.bits.length).toBe(95);

    const c39 = encodeBarcodeBits('LOCAL-123', 'code39');
    expect(c39.label).toBe('LOCAL-123');
    expect(c39.bits.length).toBeGreaterThan(50);

    const c128 = encodeBarcodeBits('LocalKit-2026', 'code128');
    const svg = renderBarcodeSvg(c128.bits, c128.label);
    expect(svg).toContain('<svg');
    expect(svg).toContain('LocalKit-2026');
  });

  it('evaluates scientific expressions safely without eval() across DEG and RAD modes', () => {
    expect(evaluateMathExpression('2 + 3 * 4^2')).toBe(50);
    expect(evaluateMathExpression('5! / 10')).toBe(12);
    expect(evaluateMathExpression('sin(30) + cos(60)', 'deg')).toBeCloseTo(1, 8);
    expect(evaluateMathExpression('sin(pi / 2)', 'rad')).toBeCloseTo(1, 8);
    expect(evaluateMathExpression('ln(e^3) + log(1000)')).toBeCloseTo(6, 8);
    expect(() => evaluateMathExpression('1 + (2 * 3')).toThrow();
    expect(() => evaluateMathExpression('unknownFn(2)')).toThrow();
  });

  it('computes all 17 domain formulas accurately', () => {
    expect(FORMULAS).toHaveLength(17);

    const si = FORMULAS.find((f) => f.id === 'simple-interest')!;
    const siOut = si.compute({ p: 10000, r: 5, t: 3 });
    expect(siOut[0].value).toBe('$1,500');
    expect(siOut[1].value).toBe('$11,500');

    const mm = FORMULAS.find((f) => f.id === 'margin-markup')!;
    const mmOut = mm.compute({ cost: 50, price: 100 });
    expect(mmOut[1].value).toBe('50%');
    expect(mmOut[2].value).toBe('100%');

    const quad = FORMULAS.find((f) => f.id === 'quadratic-solver')!;
    const quadOut = quad.compute({ a: 1, b: -5, c: 6 });
    expect(quadOut[1].value).toBe('3');
    expect(quadOut[2].value).toBe('2');
  });
});
