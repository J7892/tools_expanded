import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { encodeAnimatedGif, type GifFrameInput } from '@/lib/ico-gif';
import { bytesToBlob, downloadBlob, formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function GifMakerTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [fps, setFps] = useState(4);
  const [maxWidth, setMaxWidth] = useState(480);
  const [busy, setBusy] = useState(false);
  const [gifBlob, setGifBlob] = useState<Blob | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (gifUrl) URL.revokeObjectURL(gifUrl);
    };
  }, [gifUrl]);

  const move = (idx: number, delta: number) => {
    const t = idx + delta;
    if (t < 0 || t >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  const buildGif = async () => {
    if (files.length === 0) return;
    setBusy(true);
    try {
      const first = await loadImageElement(files[0]);
      const scale = first.naturalWidth > maxWidth ? maxWidth / first.naturalWidth : 1;
      const w = Math.max(1, Math.round(first.naturalWidth * scale));
      const h = Math.max(1, Math.round(first.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const delayCs = Math.max(2, Math.round(100 / Math.max(1, fps)));
      const frames: GifFrameInput[] = [];

      for (const f of files) {
        const img = await loadImageElement(f);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * s;
        const dh = img.naturalHeight * s;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        frames.push({ rgba: ctx.getImageData(0, 0, w, h).data, delayCs });
      }

      const bytes = encodeAnimatedGif(w, h, frames, 0);
      const blob = bytesToBlob(bytes, 'image/gif');
      setGifBlob(blob);
      setGifUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">
            <span className="text-muted">FPS:</span>
            <input
              type="number"
              min={1}
              max={24}
              value={fps}
              onChange={(e) => setFps(Math.max(1, Math.min(24, Number(e.target.value) || 4)))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted">Max Width (px):</span>
            <input
              type="number"
              min={120}
              max={1080}
              step={40}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Math.max(120, Math.min(1080, Number(e.target.value) || 480)))}
              className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <Button variant="primary" size="sm" disabled={files.length === 0 || busy} onClick={() => void buildGif()}>
            {busy ? 'Encoding GIF…' : `Build GIF (${files.length} frames)`}
          </Button>
          {gifBlob && (
            <Button size="sm" onClick={() => downloadBlob(gifBlob, 'animation.gif')}>
              <Download className="size-3.5" />
              Download GIF ({formatBytes(gifBlob.size)})
            </Button>
          )}
        </div>

        <FileDropzone
          accept="image/*"
          multiple
          compact={files.length > 0}
          onFiles={(f) => setFiles((prev) => [...prev, ...f])}
          label="Drop 2 or more images to create an animated GIF"
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {files.length > 0 && (
          <Card className="divide-y divide-border overflow-hidden self-start">
            {files.map((f, idx) => (
              <div key={`${f.name}-${idx}`} className="flex items-center gap-2 px-3 py-2 text-xs">
                <span className="font-mono text-muted">{idx + 1}.</span>
                <span className="min-w-0 flex-1 truncate text-fg">{f.name}</span>
                <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}>
                  <ArrowUp className="size-3" />
                </Button>
                <Button size="sm" variant="ghost" disabled={idx === files.length - 1} onClick={() => move(idx, 1)}>
                  <ArrowDown className="size-3" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))}>
                  <Trash2 className="size-3" />
                </Button>
              </div>
            ))}
          </Card>
        )}

        {gifUrl && (
          <Card className="flex items-center justify-center bg-surface-2/40 p-4">
            <img src={gifUrl} alt="Animated GIF preview" className="max-h-[60vh] rounded border border-border" />
          </Card>
        )}
      </div>
    </div>
  );
}
