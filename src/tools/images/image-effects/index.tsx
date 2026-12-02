import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { IMAGE_EFFECTS, applyEffectToCanvas, type ImageEffectId } from '@/lib/image-effects';
import { hexToRgb } from '@/lib/color';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageEffectsTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [effect, setEffect] = useState<ImageEffectId>(
    (initialPreset?.effect as ImageEffectId) ?? 'duotone'
  );
  const [intensity, setIntensity] = useState(85);
  const [duoA, setDuoA] = useState('#1e1b4b');
  const [duoB, setDuoB] = useState('#facc15');
  const [showOrig, setShowOrig] = useState(false);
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
    if (!showOrig) {
      const a = hexToRgb(duoA) ?? { r: 30, g: 27, b: 75 };
      const b = hexToRgb(duoB) ?? { r: 250, g: 204, b: 21 };
      applyEffectToCanvas(
        ctx,
        canvas.width,
        canvas.height,
        effect,
        intensity,
        [a.r, a.g, a.b],
        [b.r, b.g, b.b]
      );
    }
  }, [imgEl, effect, intensity, duoA, duoB, showOrig]);

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to apply pixel effects"
        sublabel="21 deterministic Canvas effects: grayscale, duotone, halftone, sketch, emboss, glitch, and more"
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[290px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="grid grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-1">
          {IMAGE_EFFECTS.map((ef) => (
            <Button
              key={ef.id}
              size="sm"
              variant={effect === ef.id ? 'primary' : 'secondary'}
              onClick={() => setEffect(ef.id)}
              className="justify-start truncate"
            >
              {ef.label}
            </Button>
          ))}
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Intensity</span>
            <span className="font-mono">{intensity}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </label>

        {effect === 'duotone' && (
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-muted">Shadow</span>
              <input
                type="color"
                value={duoA}
                onChange={(e) => setDuoA(e.target.value)}
                className="h-8 w-full rounded border border-border bg-bg p-0.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted">Highlight</span>
              <input
                type="color"
                value={duoB}
                onChange={(e) => setDuoB(e.target.value)}
                className="h-8 w-full rounded border border-border bg-bg p-0.5"
              />
            </label>
          </div>
        )}

        <div className="space-y-2 border-t border-border pt-3">
          <Button
            size="sm"
            className="w-full"
            onPointerDown={() => setShowOrig(true)}
            onPointerUp={() => setShowOrig(false)}
            onPointerLeave={() => setShowOrig(false)}
          >
            Hold to Compare Original
          </Button>
          <Button
            variant="primary"
            className="w-full"
            onClick={() =>
              canvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, replaceExt(file.name, `${effect}.png`)),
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
        </div>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas ref={canvasRef} className="max-h-[70vh] max-w-full rounded border border-border shadow-xs" />
      </Card>
    </div>
  );
}
