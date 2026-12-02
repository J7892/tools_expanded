import { useEffect, useRef, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface SheetItem {
  file: File;
  el: HTMLImageElement;
}

export default function ContactSheetTool({ initialFiles }: ToolProps) {
  const [items, setItems] = useState<SheetItem[]>([]);
  const [cols, setCols] = useState(4);
  const [cellSize, setCellSize] = useState(260);
  const [gap, setGap] = useState(18);
  const [showLabels, setShowLabels] = useState(true);
  const [darkBg, setDarkBg] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addFiles = async (files: File[]) => {
    const loaded: SheetItem[] = [];
    for (const file of files) {
      loaded.push({ file, el: await loadImageElement(file) });
    }
    setItems((prev) => [...prev, ...loaded]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return;

    const rows = Math.ceil(items.length / cols);
    const labelH = showLabels ? 24 : 0;
    const pad = gap;
    const outW = pad * 2 + cols * cellSize + (cols - 1) * gap;
    const outH = pad * 2 + rows * (cellSize + labelH) + (rows - 1) * gap;

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = darkBg ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, outW, outH);

    items.forEach((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = pad + c * (cellSize + gap);
      const y = pad + r * (cellSize + labelH + gap);

      ctx.fillStyle = darkBg ? '#1e293b' : '#ffffff';
      ctx.fillRect(x, y, cellSize, cellSize);

      const scale = Math.min(cellSize / item.el.naturalWidth, cellSize / item.el.naturalHeight);
      const dw = item.el.naturalWidth * scale;
      const dh = item.el.naturalHeight * scale;
      ctx.drawImage(item.el, x + (cellSize - dw) / 2, y + (cellSize - dh) / 2, dw, dh);

      if (showLabels) {
        ctx.fillStyle = darkBg ? '#cbd5e1' : '#334155';
        ctx.font = '500 12px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const name = item.file.name.length > 26 ? `${item.file.name.slice(0, 24)}…` : item.file.name;
        ctx.fillText(name, x + cellSize / 2, y + cellSize + labelH / 2);
      }
    });
  }, [items, cols, cellSize, gap, showLabels, darkBg]);

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Columns:</span>
            <input
              type="number"
              min={1}
              max={10}
              value={cols}
              onChange={(e) => setCols(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Tile (px):</span>
            <input
              type="number"
              min={80}
              max={600}
              step={20}
              value={cellSize}
              onChange={(e) => setCellSize(Math.max(80, Math.min(600, Number(e.target.value) || 200)))}
              className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Gap:</span>
            <input
              type="number"
              min={0}
              max={80}
              value={gap}
              onChange={(e) => setGap(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-accent" />
            <span>Filenames</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={darkBg} onChange={(e) => setDarkBg(e.target.checked)} className="accent-accent" />
            <span>Dark sheet</span>
          </label>

          {items.length > 0 && (
            <div className="ml-auto flex gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => canvasRef.current?.toBlob((b) => b && downloadBlob(b, 'contact-sheet.png'), 'image/png')}
              >
                <Download className="size-3.5" />
                Export PNG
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
          label="Drop images to generate a contact sheet"
        />
      </Card>

      {items.length > 0 && (
        <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
          <canvas ref={canvasRef} className="max-h-[70vh] max-w-full rounded border border-border" />
        </Card>
      )}
    </div>
  );
}
