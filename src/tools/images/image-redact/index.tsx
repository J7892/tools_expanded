import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type RedactMode = 'pixelate' | 'blur' | 'solid';

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: RedactMode;
  strength: number;
}

export default function ImageRedactTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<RedactMode>((initialPreset?.mode as RedactMode) ?? 'pixelate');
  const [strength, setStrength] = useState(14);
  const [boxes, setBoxes] = useState<RectBox[]>([]);
  const [draft, setDraft] = useState<RectBox | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!file) {
      setImgEl(null);
      setBoxes([]);
      return;
    }
    void loadImageElement(file).then((img) => {
      setImgEl(img);
      setBoxes([]);
    });
  }, [file]);

  const drawScene = (list: RectBox[], activeDraft: RectBox | null) => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(imgEl, 0, 0);

    const applyBox = (b: RectBox) => {
      const x = Math.round(Math.min(b.x, b.x + b.w));
      const y = Math.round(Math.min(b.y, b.y + b.h));
      const w = Math.round(Math.abs(b.w));
      const h = Math.round(Math.abs(b.h));
      if (w < 2 || h < 2) return;

      if (b.mode === 'solid') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, w, h);
      } else if (b.mode === 'blur') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.filter = `blur(${b.strength}px)`;
        ctx.drawImage(imgEl, 0, 0);
        ctx.restore();
      } else {
        // True pixelation via downscale/upscale offscreen canvas
        const block = Math.max(4, b.strength);
        const smallW = Math.max(1, Math.ceil(w / block));
        const smallH = Math.max(1, Math.ceil(h / block));
        const tmp = document.createElement('canvas');
        tmp.width = smallW;
        tmp.height = smallH;
        const tctx = tmp.getContext('2d');
        if (!tctx) return;
        tctx.imageSmoothingEnabled = false;
        tctx.drawImage(imgEl, x, y, w, h, 0, 0, smallW, smallH);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, smallW, smallH, x, y, w, h);
        ctx.restore();
      }
    };

    for (const b of list) applyBox(b);
    if (activeDraft) {
      applyBox(activeDraft);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = Math.max(2, Math.round(canvas.width / 400));
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(activeDraft.x, activeDraft.y, activeDraft.w, activeDraft.h);
      ctx.setLineDash([]);
    }
  };

  useEffect(() => {
    drawScene(boxes, draft);
  }, [imgEl, boxes, draft]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, replaceExt(file.name, 'redacted.png'));
    }, 'image/png');
  };

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a screenshot or photo to redact"
        sublabel="Drag across sensitive areas to pixelate, blur, or black out permanently"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5">
        <div className="flex gap-1.5">
          {(['pixelate', 'blur', 'solid'] as RedactMode[]).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={mode === m ? 'primary' : 'secondary'}
              onClick={() => setMode(m)}
              className="capitalize"
            >
              {m}
            </Button>
          ))}
        </div>

        {mode !== 'solid' && (
          <label className="flex items-center gap-2 text-xs text-muted">
            <span>Strength</span>
            <input
              type="range"
              min={6}
              max={36}
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="w-28 accent-accent"
            />
            <span className="font-mono text-fg">{strength}</span>
          </label>
        )}

        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            size="sm"
            disabled={boxes.length === 0}
            onClick={() => setBoxes((b) => b.slice(0, -1))}
          >
            <RotateCcw className="size-3.5" />
            Undo
          </Button>
          <Button size="sm" disabled={boxes.length === 0} onClick={() => setBoxes([])}>
            <Trash2 className="size-3.5" />
            Clear ({boxes.length})
          </Button>
          <Button size="sm" variant="primary" onClick={handleExport}>
            <Download className="size-3.5" />
            Export PNG
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New
          </Button>
        </div>
      </Card>

      <Card className="overflow-auto bg-surface-2/50 p-4 text-center">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = toCanvasCoords(e);
            startRef.current = pt;
            setDraft({ x: pt.x, y: pt.y, w: 0, h: 0, mode, strength });
          }}
          onPointerMove={(e) => {
            if (!startRef.current) return;
            const pt = toCanvasCoords(e);
            setDraft({
              x: startRef.current.x,
              y: startRef.current.y,
              w: pt.x - startRef.current.x,
              h: pt.y - startRef.current.y,
              mode,
              strength,
            });
          }}
          onPointerUp={() => {
            if (draft && (Math.abs(draft.w) > 3 || Math.abs(draft.h) > 3)) {
              setBoxes((prev) => [...prev, draft]);
            }
            startRef.current = null;
            setDraft(null);
          }}
          className="mx-auto max-h-[65vh] max-w-full cursor-crosshair rounded border border-border shadow-xs touch-none"
        />
      </Card>
    </div>
  );
}
