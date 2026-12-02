import { useEffect, useRef, useState } from 'react';
import { Download, FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement, type ImageOutputFormat, IMAGE_FORMAT_META } from '@/lib/image';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface Stroke {
  points: Array<{ x: number; y: number }>;
  color: string;
  size: number;
}

interface TextStamp {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
}

export default function PhotoEditorTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [tab, setTab] = useState<'adjust' | 'crop' | 'annotate'>(
    (initialPreset?.tab as 'adjust' | 'crop' | 'annotate') ?? 'adjust'
  );

  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [hue, setHue] = useState(0);
  const [blur, setBlur] = useState(0);
  const [sepia, setSepia] = useState(0);

  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<'orig' | '1:1' | '16:9' | '4:3' | '4:5' | '9:16'>('orig');

  const [annotateTool, setAnnotateTool] = useState<'draw' | 'text'>('draw');
  const [penColor, setPenColor] = useState('#ef4444');
  const [penSize, setPenSize] = useState(5);
  const [stampText, setStampText] = useState('Note');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [texts, setTexts] = useState<TextStamp[]>([]);
  const drawingRef = useRef<Stroke | null>(null);
  const [format, setFormat] = useState<ImageOutputFormat>('image/png');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) {
      setImgEl(null);
      return;
    }
    void loadImageElement(file).then((img) => {
      setImgEl(img);
      setStrokes([]);
      setTexts([]);
    });
  }, [file]);

  const resetAll = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setHue(0);
    setBlur(0);
    setSepia(0);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setAspect('orig');
    setStrokes([]);
    setTexts([]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;

    const swap = rotation === 90 || rotation === 270;
    const baseW = swap ? imgEl.naturalHeight : imgEl.naturalWidth;
    const baseH = swap ? imgEl.naturalWidth : imgEl.naturalHeight;

    let outW = baseW;
    let outH = baseH;
    if (aspect !== 'orig') {
      const [aw, ah] = aspect.split(':').map(Number);
      const target = aw / ah;
      if (baseW / baseH > target) {
        outW = Math.round(baseH * target);
        outH = baseH;
      } else {
        outW = baseW;
        outH = Math.round(baseW / target);
      }
    }

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, outW, outH);
    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg) blur(${blur}px) sepia(${sepia}%)`;
    ctx.translate(outW / 2, outH / 2);
    if (rotation) ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);
    ctx.restore();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of strokes) {
      if (s.points.length < 2) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i].x, s.points[i].y);
      ctx.stroke();
    }
    for (const t of texts) {
      ctx.font = `700 ${t.size}px system-ui, sans-serif`;
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
  }, [imgEl, brightness, contrast, saturation, hue, blur, sepia, rotation, flipH, flipV, aspect, strokes, texts]);

  const toCanvasPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  };

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a photo to edit"
        sublabel="Adjustments, crop, rotate/flip, draw & text — 100% local"
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <Card className="p-4 space-y-4 self-start">
        <div className="flex gap-1">
          {(['adjust', 'crop', 'annotate'] as const).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={tab === t ? 'primary' : 'secondary'}
              onClick={() => setTab(t)}
              className="flex-1 capitalize"
            >
              {t}
            </Button>
          ))}
        </div>

        {tab === 'adjust' && (
          <div className="space-y-3 text-xs">
            {[
              { label: 'Brightness', val: brightness, set: setBrightness, min: 20, max: 200, unit: '%' },
              { label: 'Contrast', val: contrast, set: setContrast, min: 20, max: 200, unit: '%' },
              { label: 'Saturation', val: saturation, set: setSaturation, min: 0, max: 250, unit: '%' },
              { label: 'Hue', val: hue, set: setHue, min: -180, max: 180, unit: '°' },
              { label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
              { label: 'Blur', val: blur, set: setBlur, min: 0, max: 20, unit: 'px' },
            ].map((s) => (
              <label key={s.label} className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted">{s.label}</span>
                  <span className="font-mono text-fg">
                    {s.val}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </label>
            ))}
          </div>
        )}

        {tab === 'crop' && (
          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-medium text-muted">Rotate &amp; Flip</div>
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" onClick={() => setRotation((r) => (r + 90) % 360)}>
                  <RotateCw className="size-3.5" />
                  Rotate 90°
                </Button>
                <Button size="sm" onClick={() => setRotation((r) => (r + 270) % 360)}>
                  <RotateCcw className="size-3.5" />
                  Rotate -90°
                </Button>
                <Button size="sm" variant={flipH ? 'primary' : 'secondary'} onClick={() => setFlipH((v) => !v)}>
                  <FlipHorizontal2 className="size-3.5" />
                  Flip H
                </Button>
                <Button size="sm" variant={flipV ? 'primary' : 'secondary'} onClick={() => setFlipV((v) => !v)}>
                  <FlipVertical2 className="size-3.5" />
                  Flip V
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-medium text-muted">Center Aspect Crop</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['orig', '1:1', '16:9', '4:3', '4:5', '9:16'] as const).map((a) => (
                  <Button
                    key={a}
                    size="sm"
                    variant={aspect === a ? 'primary' : 'secondary'}
                    onClick={() => setAspect(a)}
                  >
                    {a === 'orig' ? 'Original' : a}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'annotate' && (
          <div className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={annotateTool === 'draw' ? 'primary' : 'secondary'}
                onClick={() => setAnnotateTool('draw')}
                className="flex-1"
              >
                Freehand Pen
              </Button>
              <Button
                size="sm"
                variant={annotateTool === 'text' ? 'primary' : 'secondary'}
                onClick={() => setAnnotateTool('text')}
                className="flex-1"
              >
                Click Text
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={penColor}
                onChange={(e) => setPenColor(e.target.value)}
                className="h-8 w-12 rounded border border-border bg-bg p-0.5"
              />
              <input
                type="range"
                min={2}
                max={48}
                value={penSize}
                onChange={(e) => setPenSize(Number(e.target.value))}
                className="flex-1 accent-accent"
              />
              <span className="font-mono">{penSize}px</span>
            </div>
            {annotateTool === 'text' && (
              <input
                value={stampText}
                onChange={(e) => setStampText(e.target.value)}
                placeholder="Label text…"
                className="h-8 w-full rounded border border-border bg-bg px-2 text-fg"
              />
            )}
            <Button
              size="sm"
              onClick={() => {
                if (annotateTool === 'draw') setStrokes((s) => s.slice(0, -1));
                else setTexts((t) => t.slice(0, -1));
              }}
            >
              Undo Last
            </Button>
          </div>
        )}

        <div className="space-y-2 border-t border-border pt-3">
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-xs text-fg"
          >
            <option value="image/png">Export PNG</option>
            <option value="image/jpeg">Export JPEG</option>
            <option value="image/webp">Export WebP</option>
          </select>
          <Button
            variant="primary"
            className="w-full"
            onClick={() =>
              canvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, replaceExt(file.name, `edited.${IMAGE_FORMAT_META[format].ext}`)),
                format,
                0.92
              )
            }
          >
            <Download className="size-4" />
            Download Image
          </Button>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" className="flex-1" onClick={resetAll}>
              Reset
            </Button>
            <Button size="sm" variant="ghost" className="flex-1" onClick={() => setFile(null)}>
              New Photo
            </Button>
          </div>
        </div>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/50 p-4">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (tab !== 'annotate') return;
            const pt = toCanvasPt(e);
            if (annotateTool === 'text') {
              if (stampText.trim()) {
                setTexts((prev) => [
                  ...prev,
                  { x: pt.x, y: pt.y, text: stampText, color: penColor, size: Math.max(16, penSize * 4) },
                ]);
              }
              return;
            }
            e.currentTarget.setPointerCapture(e.pointerId);
            const next: Stroke = { points: [pt], color: penColor, size: penSize };
            drawingRef.current = next;
            setStrokes((prev) => [...prev, next]);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            const pt = toCanvasPt(e);
            drawingRef.current.points.push(pt);
            setStrokes((prev) => [...prev.slice(0, -1), { ...drawingRef.current! }]);
          }}
          onPointerUp={() => {
            drawingRef.current = null;
          }}
          className={`max-h-[70vh] max-w-full rounded border border-border shadow-xs touch-none ${
            tab === 'annotate' ? 'cursor-crosshair' : ''
          }`}
        />
      </Card>
    </div>
  );
}
