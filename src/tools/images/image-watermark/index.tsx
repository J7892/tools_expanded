import { useEffect, useRef, useState } from 'react';
import { Archive, Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob, downloadZip, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type Position = 'bottom-right' | 'center' | 'tiled';

export default function ImageWatermarkTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [previewImg, setPreviewImg] = useState<HTMLImageElement | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [position, setPosition] = useState<Position>('tiled');
  const [opacity, setOpacity] = useState(0.32);
  const [fontSizePct, setFontSizePct] = useState(6);
  const [color, setColor] = useState('#ffffff');
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (files.length === 0) {
      setPreviewImg(null);
      return;
    }
    void loadImageElement(files[0]).then(setPreviewImg);
  }, [files]);

  const paintWatermark = (canvas: HTMLCanvasElement, img: HTMLImageElement) => {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);

    const fontPx = Math.max(14, Math.round((Math.min(canvas.width, canvas.height) * fontSizePct) / 100));
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.font = `700 ${fontPx}px system-ui, sans-serif`;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 4;

    if (position === 'bottom-right') {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(text, canvas.width - fontPx * 0.6, canvas.height - fontPx * 0.6);
    } else if (position === 'center') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.PI / 8);
      ctx.fillText(text, 0, 0);
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const stepX = Math.max(fontPx * 5, ctx.measureText(text).width + fontPx * 2.5);
      const stepY = fontPx * 4;
      ctx.rotate(-Math.PI / 6);
      const diag = Math.hypot(canvas.width, canvas.height);
      for (let y = -diag; y < diag * 1.5; y += stepY) {
        for (let x = -diag; x < diag * 1.5; x += stepX) {
          ctx.fillText(text, x, y);
        }
      }
    }
    ctx.restore();
  };

  useEffect(() => {
    if (canvasRef.current && previewImg) paintWatermark(canvasRef.current, previewImg);
  }, [previewImg, text, position, opacity, fontSizePct, color]);

  const handleExport = async () => {
    if (files.length === 0) return;
    setBusy(true);
    try {
      const renderFile = async (f: File) => {
        const img = await loadImageElement(f);
        const c = document.createElement('canvas');
        paintWatermark(c, img);
        return new Promise<Blob>((res, rej) =>
          c.toBlob((b) => (b ? res(b) : rej(new Error('Export failed'))), 'image/png')
        );
      };
      if (files.length === 1) {
        downloadBlob(await renderFile(files[0]), replaceExt(files[0].name, 'watermarked.png'));
      } else {
        const entries: Array<{ name: string; data: Blob }> = [];
        for (const f of files) entries.push({ name: replaceExt(f.name, 'png'), data: await renderFile(f) });
        await downloadZip(entries, 'watermarked-images.zip');
      }
    } finally {
      setBusy(false);
    }
  };

  if (files.length === 0) {
    return (
      <FileDropzone
        accept="image/*"
        multiple
        onFiles={setFiles}
        label="Drop one or more images to watermark"
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <label className="block space-y-1">
          <span className="font-medium text-muted">Watermark Text</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          />
        </label>

        <div className="space-y-1.5">
          <span className="font-medium text-muted">Layout</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['tiled', 'center', 'bottom-right'] as Position[]).map((p) => (
              <Button
                key={p}
                size="sm"
                variant={position === p ? 'primary' : 'secondary'}
                onClick={() => setPosition(p)}
                className="capitalize text-[11px]"
              >
                {p === 'bottom-right' ? 'Corner' : p}
              </Button>
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Opacity</span>
            <span className="font-mono">{Math.round(opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.02}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Size</span>
            <span className="font-mono">{fontSizePct}%</span>
          </div>
          <input
            type="range"
            min={2}
            max={18}
            value={fontSizePct}
            onChange={(e) => setFontSizePct(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        <label className="flex items-center justify-between">
          <span className="text-muted">Text Color</span>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-8 w-12 rounded border border-border bg-bg p-0.5"
          />
        </label>

        <Button variant="primary" className="w-full" disabled={busy} onClick={() => void handleExport()}>
          {files.length > 1 ? <Archive className="size-4" /> : <Download className="size-4" />}
          {busy ? 'Rendering…' : files.length > 1 ? `Download ZIP (${files.length})` : 'Download PNG'}
        </Button>
        <Button size="sm" variant="ghost" className="w-full" onClick={() => setFiles([])}>
          Change Image(s)
        </Button>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas ref={canvasRef} className="max-h-[70vh] max-w-full rounded border border-border" />
      </Card>
    </div>
  );
}
