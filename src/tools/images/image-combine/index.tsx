import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface LoadedImg {
  id: string;
  file: File;
  el: HTMLImageElement;
}

export default function ImageCombineTool({ initialFiles, initialPreset }: ToolProps) {
  const [items, setItems] = useState<LoadedImg[]>([]);
  const [direction, setDirection] = useState<'vertical' | 'horizontal'>(
    (initialPreset?.direction as 'vertical' | 'horizontal') ?? 'vertical'
  );
  const [gap, setGap] = useState(0);
  const [bg, setBg] = useState('#ffffff');
  const [matchSize, setMatchSize] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addFiles = async (files: File[]) => {
    const loaded: LoadedImg[] = [];
    for (const file of files) {
      const el = await loadImageElement(file);
      loaded.push({ id: `${file.name}-${Date.now()}-${Math.random()}`, file, el });
    }
    setItems((prev) => [...prev, ...loaded]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return;

    const dims = items.map((i) => ({ w: i.el.naturalWidth, h: i.el.naturalHeight }));
    const targetCross =
      direction === 'vertical'
        ? Math.max(...dims.map((d) => d.w))
        : Math.max(...dims.map((d) => d.h));

    const scaled = dims.map((d) => {
      if (!matchSize) return d;
      if (direction === 'vertical') {
        const s = targetCross / d.w;
        return { w: Math.round(d.w * s), h: Math.round(d.h * s) };
      } else {
        const s = targetCross / d.h;
        return { w: Math.round(d.w * s), h: Math.round(d.h * s) };
      }
    });

    const totalW =
      direction === 'vertical'
        ? targetCross
        : scaled.reduce((s, d) => s + d.w, 0) + gap * Math.max(0, scaled.length - 1);
    const totalH =
      direction === 'vertical'
        ? scaled.reduce((s, d) => s + d.h, 0) + gap * Math.max(0, scaled.length - 1)
        : targetCross;

    canvas.width = Math.max(1, totalW);
    canvas.height = Math.max(1, totalH);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let cursor = 0;
    items.forEach((item, idx) => {
      const { w, h } = scaled[idx];
      if (direction === 'vertical') {
        ctx.drawImage(item.el, Math.round((totalW - w) / 2), cursor, w, h);
        cursor += h + gap;
      } else {
        ctx.drawImage(item.el, cursor, Math.round((totalH - h) / 2), w, h);
        cursor += w + gap;
      }
    });
  }, [items, direction, gap, bg, matchSize]);

  const move = (idx: number, delta: number) => {
    const t = idx + delta;
    if (t < 0 || t >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant={direction === 'vertical' ? 'primary' : 'secondary'} onClick={() => setDirection('vertical')}>
            Stack Vertically
          </Button>
          <Button size="sm" variant={direction === 'horizontal' ? 'primary' : 'secondary'} onClick={() => setDirection('horizontal')}>
            Side by Side
          </Button>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Gap (px):</span>
            <input
              type="number"
              min={0}
              max={200}
              value={gap}
              onChange={(e) => setGap(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Fill:</span>
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-10 rounded border border-border bg-bg p-0.5" />
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={matchSize} onChange={(e) => setMatchSize(e.target.checked)} className="accent-accent" />
            <span>Scale to match {direction === 'vertical' ? 'width' : 'height'}</span>
          </label>
          {items.length > 0 && (
            <Button
              size="sm"
              variant="primary"
              className="ml-auto"
              onClick={() => canvasRef.current?.toBlob((b) => b && downloadBlob(b, 'combined.png'), 'image/png')}
            >
              <Download className="size-3.5" />
              Export PNG
            </Button>
          )}
        </div>

        <FileDropzone
          accept="image/*"
          multiple
          compact={items.length > 0}
          onFiles={(f) => void addFiles(f)}
          label="Drop images to stitch together"
        />
      </Card>

      {items.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <Card className="divide-y divide-border overflow-hidden self-start">
            {items.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2 px-3 py-2 text-xs">
                <span className="font-mono text-muted">{idx + 1}.</span>
                <span className="min-w-0 flex-1 truncate text-fg">{item.file.name}</span>
                <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}>
                  <ArrowUp className="size-3" />
                </Button>
                <Button size="sm" variant="ghost" disabled={idx === items.length - 1} onClick={() => move(idx, 1)}>
                  <ArrowDown className="size-3" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}>
                  <Trash2 className="size-3" />
                </Button>
              </div>
            ))}
          </Card>

          <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
            <canvas ref={canvasRef} className="max-h-[70vh] max-w-full rounded border border-border" />
          </Card>
        </div>
      )}
    </div>
  );
}
