import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { removeBackgroundPixels, type BgRemoveMode } from '@/lib/image-palette';
import { hexToRgb, rgbToHex } from '@/lib/color';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function BackgroundRemoverTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<BgRemoveMode>(
    (initialPreset?.mode as BgRemoveMode) ?? 'solid-flood'
  );
  const [targetHex, setTargetHex] = useState((initialPreset?.target as string) ?? '#ffffff');
  const [inkHex, setInkHex] = useState('#0f172a');
  const [tolerance, setTolerance] = useState(36);
  const [feather, setFeather] = useState(14);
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
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.drawImage(imgEl, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const targetRgb = hexToRgb(targetHex) ?? { r: 255, g: 255, b: 255 };
    const inkRgb = hexToRgb(inkHex) ?? { r: 15, g: 23, b: 42 };

    removeBackgroundPixels(imgData.data, canvas.width, canvas.height, {
      mode,
      targetRgb,
      tolerance,
      feather,
      inkColor: inkRgb,
    });
    ctx.putImageData(imgData, 0, 0);
  }, [imgEl, mode, targetHex, inkHex, tolerance, feather]);

  const pickColorFromCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!imgEl || (mode !== 'solid-flood' && mode !== 'solid-global')) return;
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * imgEl.naturalWidth);
    const y = Math.floor(((e.clientY - r.top) / r.height) * imgEl.naturalHeight);
    const tmp = document.createElement('canvas');
    tmp.width = 1;
    tmp.height = 1;
    const tctx = tmp.getContext('2d')!;
    tctx.drawImage(imgEl, x, y, 1, 1, 0, 0, 1, 1);
    const px = tctx.getImageData(0, 0, 1, 1).data;
    setTargetHex(rgbToHex({ r: px[0], g: px[1], b: px[2] }));
  };

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a logo, product, signature, or green-screen image"
        sublabel="Click anywhere on the image to sample the background color"
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="space-y-1.5">
          <div className="font-medium text-muted">Removal Mode</div>
          <div className="grid gap-1.5">
            {[
              { id: 'solid-flood', label: 'Edge Flood-Fill (Keep Interior)' },
              { id: 'solid-global', label: 'Global Color Match (All Matching)' },
              { id: 'signature', label: 'Signature Lift (Paper → Alpha)' },
              { id: 'chroma-green', label: 'Green Screen Chroma-Key' },
            ].map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant={mode === m.id ? 'primary' : 'secondary'}
                onClick={() => setMode(m.id as BgRemoveMode)}
                className="justify-start"
              >
                {m.label}
              </Button>
            ))}
          </div>
        </div>

        {(mode === 'solid-flood' || mode === 'solid-global') && (
          <label className="block space-y-1">
            <span className="font-medium text-muted">Target Color (or click image)</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={targetHex}
                onChange={(e) => setTargetHex(e.target.value)}
                className="h-9 w-12 rounded border border-border bg-bg p-0.5"
              />
              <span className="font-mono text-fg">{targetHex.toUpperCase()}</span>
            </div>
          </label>
        )}

        {mode === 'signature' && (
          <label className="block space-y-1">
            <span className="font-medium text-muted">Signature Ink Color</span>
            <input
              type="color"
              value={inkHex}
              onChange={(e) => setInkHex(e.target.value)}
              className="h-9 w-14 rounded border border-border bg-bg p-0.5"
            />
          </label>
        )}

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Tolerance</span>
            <span className="font-mono">{tolerance}</span>
          </div>
          <input
            type="range"
            min={1}
            max={150}
            value={tolerance}
            onChange={(e) => setTolerance(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Edge Feather</span>
            <span className="font-mono">{feather}</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            value={feather}
            onChange={(e) => setFeather(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        <Button
          variant="primary"
          className="w-full"
          onClick={() =>
            canvasRef.current?.toBlob(
              (b) => b && downloadBlob(b, replaceExt(file.name, 'transparent.png')),
              'image/png'
            )
          }
        >
          <Download className="size-4" />
          Download Transparent PNG
        </Button>
        <Button size="sm" variant="ghost" className="w-full" onClick={() => setFile(null)}>
          New Image
        </Button>
      </Card>

      <Card
        className="flex items-center justify-center overflow-auto p-4"
        style={{
          backgroundImage:
            'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
          backgroundSize: '16px 16px',
          backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
        }}
      >
        <canvas
          ref={canvasRef}
          onClick={pickColorFromCanvas}
          title={mode.startsWith('solid') ? 'Click a pixel to sample target color' : undefined}
          className="max-h-[70vh] max-w-full cursor-crosshair rounded border border-border"
        />
      </Card>
    </div>
  );
}
