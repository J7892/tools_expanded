import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageCaptionTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [style, setStyle] = useState<'meme' | 'banner'>(
    (initialPreset?.style as 'meme' | 'banner') ?? 'meme'
  );
  const [topText, setTopText] = useState('ZERO UPLOADS');
  const [bottomText, setBottomText] = useState('100% LOCAL IN BROWSER');
  const [fontSizePct, setFontSizePct] = useState(8);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) {
      setImgEl(null);
      return;
    }
    void loadImageElement(file).then(setImgEl);
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    const fontPx = Math.max(18, Math.round((w * fontSizePct) / 100));

    if (style === 'banner') {
      const barH = Math.round(fontPx * 2.2);
      canvas.width = w;
      canvas.height = h + barH;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 ${fontPx}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(topText, w / 2, barH / 2, w - 32);
      ctx.drawImage(imgEl, 0, barH);
      return;
    }

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(imgEl, 0, 0);

    ctx.font = `900 ${fontPx}px Impact, "Arial Black", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, Math.round(fontPx * 0.14));
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#ffffff';

    if (topText.trim()) {
      ctx.textBaseline = 'top';
      ctx.strokeText(topText.toUpperCase(), w / 2, fontPx * 0.35, w - 24);
      ctx.fillText(topText.toUpperCase(), w / 2, fontPx * 0.35, w - 24);
    }
    if (bottomText.trim()) {
      ctx.textBaseline = 'bottom';
      ctx.strokeText(bottomText.toUpperCase(), w / 2, h - fontPx * 0.35, w - 24);
      ctx.fillText(bottomText.toUpperCase(), w / 2, h - fontPx * 0.35, w - 24);
    }
  }, [imgEl, style, topText, bottomText, fontSizePct]);

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to add meme or banner captions"
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="flex gap-1.5">
          <Button size="sm" variant={style === 'meme' ? 'primary' : 'secondary'} onClick={() => setStyle('meme')} className="flex-1">
            Meme Overlay
          </Button>
          <Button size="sm" variant={style === 'banner' ? 'primary' : 'secondary'} onClick={() => setStyle('banner')} className="flex-1">
            Top Banner
          </Button>
        </div>

        <label className="block space-y-1">
          <span className="font-medium text-muted">{style === 'meme' ? 'Top Text' : 'Caption Text'}</span>
          <input
            value={topText}
            onChange={(e) => setTopText(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          />
        </label>

        {style === 'meme' && (
          <label className="block space-y-1">
            <span className="font-medium text-muted">Bottom Text</span>
            <input
              value={bottomText}
              onChange={(e) => setBottomText(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            />
          </label>
        )}

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Font Scale</span>
            <span className="font-mono">{fontSizePct}%</span>
          </div>
          <input
            type="range"
            min={3}
            max={16}
            value={fontSizePct}
            onChange={(e) => setFontSizePct(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        <Button
          variant="primary"
          className="w-full"
          onClick={() =>
            canvasRef.current?.toBlob(
              (b) => b && downloadBlob(b, replaceExt(file.name, 'captioned.png')),
              'image/png'
            )
          }
        >
          <Download className="size-4" />
          Download PNG
        </Button>
        <Button size="sm" variant="ghost" className="w-full" onClick={() => setFile(null)}>
          New Image
        </Button>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas ref={canvasRef} className="max-h-[70vh] max-w-full rounded border border-border" />
      </Card>
    </div>
  );
}
