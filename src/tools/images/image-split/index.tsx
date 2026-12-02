import { useEffect, useRef, useState } from 'react';
import { Archive } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadZip, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageSplitTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [busy, setBusy] = useState(false);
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
    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(imgEl, 0, 0);

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = Math.max(2, Math.round(canvas.width / 350));
    ctx.setLineDash([8, 6]);
    for (let c = 1; c < cols; c++) {
      const x = (canvas.width * c) / cols;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = (canvas.height * r) / rows;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }, [imgEl, rows, cols]);

  const exportTiles = async () => {
    if (!imgEl || !file) return;
    setBusy(true);
    try {
      const tileW = Math.floor(imgEl.naturalWidth / cols);
      const tileH = Math.floor(imgEl.naturalHeight / rows);
      const entries: Array<{ name: string; data: Blob }> = [];
      const tmp = document.createElement('canvas');
      tmp.width = tileW;
      tmp.height = tileH;
      const tctx = tmp.getContext('2d')!;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          tctx.clearRect(0, 0, tileW, tileH);
          tctx.drawImage(imgEl, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH);
          const blob = await new Promise<Blob>((res, rej) =>
            tmp.toBlob((b) => (b ? res(b) : rej(new Error('Tile failed'))), 'image/png')
          );
          entries.push({
            name: replaceExt(file.name, `r${r + 1}_c${c + 1}.png`),
            data: blob,
          });
        }
      }
      await downloadZip(entries, replaceExt(file.name, `${rows}x${cols}-tiles.zip`));
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to slice into grid tiles"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-4 p-3.5 text-xs">
        <label className="flex items-center gap-2">
          <span className="text-muted">Columns:</span>
          <input
            type="number"
            min={1}
            max={12}
            value={cols}
            onChange={(e) => setCols(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
            className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted">Rows:</span>
          <input
            type="number"
            min={1}
            max={12}
            value={rows}
            onChange={(e) => setRows(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
            className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
        </label>
        {imgEl && (
          <span className="font-mono text-muted">
            Each tile: {Math.floor(imgEl.naturalWidth / cols)}×{Math.floor(imgEl.naturalHeight / rows)} px ({rows * cols} tiles)
          </span>
        )}
        <div className="ml-auto flex gap-2">
          <Button variant="primary" size="sm" disabled={busy} onClick={() => void exportTiles()}>
            <Archive className="size-3.5" />
            {busy ? 'Slicing…' : `Download ${rows * cols} Tiles (ZIP)`}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New Image
          </Button>
        </div>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas ref={canvasRef} className="max-h-[68vh] max-w-full rounded border border-border" />
      </Card>
    </div>
  );
}
