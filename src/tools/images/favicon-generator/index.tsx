import { useEffect, useRef, useState } from 'react';
import { Archive, Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { buildIcoFromPngs } from '@/lib/ico-gif';
import { bytesToBlob, downloadBlob, downloadZip } from '@/lib/handoff';
import { Button, Card, CopyButton, FileDropzone } from '@/components/ui/primitives';

const SIZES = [16, 32, 48, 180, 192, 512];

export default function FaviconGeneratorTool({ initialFiles, initialPreset }: ToolProps) {
  const [source, setSource] = useState<'image' | 'text'>(
    initialFiles?.[0] ? 'image' : ((initialPreset?.source as 'image' | 'text') ?? 'text')
  );
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [glyph, setGlyph] = useState('LK');
  const [bg, setBg] = useState('#0f172a');
  const [fg, setFg] = useState('#38bdf8');
  const [radiusPct, setRadiusPct] = useState(22);
  const [busy, setBusy] = useState(false);
  const previewRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) {
      setImgEl(null);
      return;
    }
    void loadImageElement(file).then(setImgEl);
  }, [file]);

  const drawAtSize = (canvas: HTMLCanvasElement, size: number) => {
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    const r = (size * radiusPct) / 100;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, r);
    ctx.clip();

    if (source === 'image' && imgEl) {
      const scale = Math.max(size / imgEl.naturalWidth, size / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (size - dw) / 2, (size - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = fg;
      const fontSize = Math.round(size * (glyph.length > 2 ? 0.36 : glyph.length === 2 ? 0.48 : 0.62));
      ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyph || 'A', size / 2, size / 2 + size * 0.03);
    }
    ctx.restore();
  };

  useEffect(() => {
    if (previewRef.current) drawAtSize(previewRef.current, 192);
  }, [source, imgEl, glyph, bg, fg, radiusPct]);

  const renderPngBytes = async (size: number): Promise<Uint8Array> => {
    const c = document.createElement('canvas');
    drawAtSize(c, size);
    const blob = await new Promise<Blob>((res, rej) =>
      c.toBlob((b) => (b ? res(b) : rej(new Error('PNG encode failed'))), 'image/png')
    );
    return new Uint8Array(await blob.arrayBuffer());
  };

  const downloadIcoOnly = async () => {
    setBusy(true);
    try {
      const [p16, p32, p48] = await Promise.all([
        renderPngBytes(16),
        renderPngBytes(32),
        renderPngBytes(48),
      ]);
      const ico = buildIcoFromPngs([
        { width: 16, height: 16, pngBytes: p16 },
        { width: 32, height: 32, pngBytes: p32 },
        { width: 48, height: 48, pngBytes: p48 },
      ]);
      downloadBlob(bytesToBlob(ico, 'image/x-icon'), 'favicon.ico');
    } finally {
      setBusy(false);
    }
  };

  const downloadBundleZip = async () => {
    setBusy(true);
    try {
      const pngMap = new Map<number, Uint8Array>();
      for (const s of SIZES) pngMap.set(s, await renderPngBytes(s));
      const ico = buildIcoFromPngs([16, 32, 48].map((s) => ({ width: s, height: s, pngBytes: pngMap.get(s)! })));
      const manifest = JSON.stringify(
        {
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          ],
        },
        null,
        2
      );
      await downloadZip(
        [
          { name: 'favicon.ico', data: ico },
          { name: 'favicon-16x16.png', data: pngMap.get(16)! },
          { name: 'favicon-32x32.png', data: pngMap.get(32)! },
          { name: 'apple-touch-icon.png', data: pngMap.get(180)! },
          { name: 'icon-192.png', data: pngMap.get(192)! },
          { name: 'icon-512.png', data: pngMap.get(512)! },
          { name: 'manifest.webmanifest', data: new TextEncoder().encode(manifest) },
        ],
        'favicon-bundle.zip'
      );
    } finally {
      setBusy(false);
    }
  };

  const htmlSnippet = `<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/manifest.webmanifest" />`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
      <Card className="p-4 space-y-4 text-xs">
        <div className="flex gap-2">
          <Button size="sm" variant={source === 'text' ? 'primary' : 'secondary'} onClick={() => setSource('text')}>
            Text / Emoji Icon
          </Button>
          <Button size="sm" variant={source === 'image' ? 'primary' : 'secondary'} onClick={() => setSource('image')}>
            Upload Logo
          </Button>
        </div>

        {source === 'image' ? (
          <FileDropzone
            accept="image/*,.svg"
            compact
            onFiles={(f) => setFile(f[0])}
            label={file ? file.name : 'Drop a square logo or image'}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1">
              <span className="font-medium text-muted">Letters / Emoji</span>
              <input
                value={glyph}
                maxLength={4}
                onChange={(e) => setGlyph(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-bold text-sm text-fg"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">Background</span>
              <input
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="h-9 w-full rounded border border-border bg-bg p-1"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">Foreground</span>
              <input
                type="color"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className="h-9 w-full rounded border border-border bg-bg p-1"
              />
            </label>
          </div>
        )}

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Corner Radius</span>
            <span className="font-mono">{radiusPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            value={radiusPct}
            onChange={(e) => setRadiusPct(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        <div className="space-y-1.5 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="font-medium text-muted">HTML Head Snippet</span>
            <CopyButton text={htmlSnippet} />
          </div>
          <pre className="overflow-x-auto rounded-lg bg-surface-2/60 p-2.5 font-mono text-[11px] text-fg">
            {htmlSnippet}
          </pre>
        </div>
      </Card>

      <Card className="flex flex-col items-center justify-center gap-5 p-6">
        <canvas ref={previewRef} className="size-36 rounded-2xl shadow-sm" />
        <div className="flex items-center gap-4 text-xs text-muted">
          <span>Sizes: 16, 32, 48 (.ico) + 180, 192, 512 (.png)</span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="primary" disabled={busy} onClick={() => void downloadBundleZip()}>
            <Archive className="size-4" />
            {busy ? 'Generating…' : 'Download Full ZIP Bundle'}
          </Button>
          <Button disabled={busy} onClick={() => void downloadIcoOnly()}>
            <Download className="size-4" />
            favicon.ico Only
          </Button>
        </div>
      </Card>
    </div>
  );
}
