import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob } from '@/lib/handoff';
import { slugify } from '@/lib/markdown';
import { Button, Card, CopyButton, FileDropzone } from '@/components/ui/primitives';

interface SpriteInput {
  file: File;
  el: HTMLImageElement;
}

export default function SpriteSheetTool({ initialFiles }: ToolProps) {
  const [items, setItems] = useState<SpriteInput[]>([]);
  const [cols, setCols] = useState(4);
  const [padding, setPadding] = useState(4);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addFiles = async (files: File[]) => {
    const loaded: SpriteInput[] = [];
    for (const file of files) loaded.push({ file, el: await loadImageElement(file) });
    setItems((prev) => [...prev, ...loaded]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, []);

  const layout = useMemo(() => {
    if (items.length === 0) return null;
    const cellW = Math.max(...items.map((i) => i.el.naturalWidth));
    const cellH = Math.max(...items.map((i) => i.el.naturalHeight));
    const effCols = Math.min(cols, items.length);
    const rows = Math.ceil(items.length / effCols);
    const width = effCols * cellW + (effCols + 1) * padding;
    const height = rows * cellH + (rows + 1) * padding;

    const frames = items.map((item, idx) => {
      const r = Math.floor(idx / effCols);
      const c = idx % effCols;
      const x = padding + c * (cellW + padding);
      const y = padding + r * (cellH + padding);
      const stem = slugify(item.file.name.replace(/\.[^.]+$/, '')) || `sprite-${idx + 1}`;
      return {
        name: stem,
        x,
        y,
        w: item.el.naturalWidth,
        h: item.el.naturalHeight,
        el: item.el,
      };
    });
    return { width, height, frames };
  }, [items, cols, padding]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return;
    canvas.width = layout.width;
    canvas.height = layout.height;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, layout.width, layout.height);
    for (const f of layout.frames) ctx.drawImage(f.el, f.x, f.y);
  }, [layout]);

  const cssCode = useMemo(() => {
    if (!layout) return '';
    return [
      `.sprite { display: inline-block; background-image: url('sprites.png'); background-repeat: no-repeat; }`,
      ...layout.frames.map(
        (f) => `.sprite-${f.name} { width: ${f.w}px; height: ${f.h}px; background-position: -${f.x}px -${f.y}px; }`
      ),
    ].join('\n');
  }, [layout]);

  const jsonCode = useMemo(() => {
    if (!layout) return '';
    return JSON.stringify(
      {
        sheet: { width: layout.width, height: layout.height },
        frames: Object.fromEntries(
          layout.frames.map((f) => [f.name, { x: f.x, y: f.y, w: f.w, h: f.h }])
        ),
      },
      null,
      2
    );
  }, [layout]);

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Columns:</span>
            <input
              type="number"
              min={1}
              max={16}
              value={cols}
              onChange={(e) => setCols(Math.max(1, Math.min(16, Number(e.target.value) || 1)))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Padding (px):</span>
            <input
              type="number"
              min={0}
              max={64}
              value={padding}
              onChange={(e) => setPadding(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          {layout && (
            <div className="ml-auto flex gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => canvasRef.current?.toBlob((b) => b && downloadBlob(b, 'sprites.png'), 'image/png')}
              >
                <Download className="size-3.5" />
                Download PNG ({layout.width}×{layout.height})
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setItems([])}>
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          )}
        </div>
        <FileDropzone
          accept="image/*"
          multiple
          compact={items.length > 0}
          onFiles={(f) => void addFiles(f)}
          label="Drop icons or animation frames to pack into a sprite sheet"
        />
      </Card>

      {layout && (
        <div className="space-y-4">
          <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
            <canvas ref={canvasRef} className="max-h-72 max-w-full rounded border border-border" />
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
                <span>CSS Classes</span>
                <CopyButton text={cssCode} />
              </div>
              <pre className="max-h-60 overflow-auto p-3 font-mono text-[11px] text-fg">{cssCode}</pre>
            </Card>
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
                <span>JSON Frame Atlas</span>
                <CopyButton text={jsonCode} />
              </div>
              <pre className="max-h-60 overflow-auto p-3 font-mono text-[11px] text-fg">{jsonCode}</pre>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
