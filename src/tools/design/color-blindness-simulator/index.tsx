import { useEffect, useRef, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { hexToRgb, rgbToHex } from '@/lib/color';
import { applyCvdToRgba, simulateCvdRgb, type CvdType } from '@/lib/design';
import { loadImageElement } from '@/lib/image';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

const TYPES: Array<{ id: CvdType; label: string; desc: string }> = [
  { id: 'deuteranopia', label: 'Deuteranopia', desc: 'Green-blind (~6% of males)' },
  { id: 'protanopia', label: 'Protanopia', desc: 'Red-blind (~2% of males)' },
  { id: 'tritanopia', label: 'Tritanopia', desc: 'Blue-yellow blind (rare)' },
  { id: 'achromatopsia', label: 'Achromatopsia', desc: 'Full monochromacy' },
];

export default function ColorBlindnessSimulatorTool({ initialFiles }: ToolProps) {
  const [mode, setMode] = useState<'palette' | 'image'>(initialFiles?.[0] ? 'image' : 'palette');
  const [palette, setPalette] = useState(['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6']);
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [activeCvd, setActiveCvd] = useState<CvdType>('deuteranopia');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) {
      setImgEl(null);
      return;
    }
    void loadImageElement(file).then(setImgEl);
  }, [file]);

  useEffect(() => {
    if (mode !== 'image' || !imgEl || !canvasRef.current) return;
    const c = canvasRef.current;
    c.width = imgEl.naturalWidth;
    c.height = imgEl.naturalHeight;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(imgEl, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height);
    applyCvdToRgba(data.data, activeCvd);
    ctx.putImageData(data, 0, 0);
  }, [mode, imgEl, activeCvd]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button size="sm" variant={mode === 'palette' ? 'primary' : 'secondary'} onClick={() => setMode('palette')}>
          Palette Comparison
        </Button>
        <Button size="sm" variant={mode === 'image' ? 'primary' : 'secondary'} onClick={() => setMode('image')}>
          Image Simulation
        </Button>
      </div>

      {mode === 'palette' ? (
        <div className="space-y-4">
          <Card className="p-4 space-y-3 text-xs">
            <div className="font-medium text-muted">Original Palette (click any swatch to edit)</div>
            <div className="grid grid-cols-5 gap-2">
              {palette.map((hex, i) => (
                <label key={i} className="space-y-1 cursor-pointer">
                  <input
                    type="color"
                    value={hex}
                    onChange={(e) =>
                      setPalette((prev) => prev.map((c, idx) => (idx === i ? e.target.value : c)))
                    }
                    className="h-12 w-full rounded-lg border border-border bg-bg p-0.5 cursor-pointer"
                  />
                  <div className="text-center font-mono text-muted">{hex.toUpperCase()}</div>
                </label>
              ))}
            </div>
          </Card>

          <div className="grid gap-3 md:grid-cols-2">
            {TYPES.map((t) => (
              <Card key={t.id} className="p-4 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-fg">{t.label}</span>
                  <span className="text-xs text-muted">{t.desc}</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {palette.map((hex, i) => {
                    const sim = rgbToHex(
                      simulateCvdRgb(hexToRgb(hex) ?? { r: 0, g: 0, b: 0 }, t.id)
                    );
                    return (
                      <div key={i} className="space-y-1">
                        <div className="h-12 rounded-lg border border-border/60" style={{ backgroundColor: sim }} />
                        <div className="text-center font-mono text-[10px] text-muted">{sim}</div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <FileDropzone
              accept="image/*"
              compact={Boolean(file)}
              onFiles={(f) => setFile(f[0])}
              label={file ? file.name : 'Drop an image or UI screenshot to simulate color vision deficiency'}
            />
            {file && (
              <div className="flex flex-wrap gap-1.5">
                {TYPES.map((t) => (
                  <Button
                    key={t.id}
                    size="sm"
                    variant={activeCvd === t.id ? 'primary' : 'secondary'}
                    onClick={() => setActiveCvd(t.id)}
                  >
                    {t.label}
                  </Button>
                ))}
              </div>
            )}
          </Card>
          {file && (
            <Card className="flex justify-center overflow-auto bg-surface-2/40 p-4">
              <canvas ref={canvasRef} className="max-h-[65vh] max-w-full rounded border border-border" />
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
