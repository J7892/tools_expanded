import { useEffect, useRef, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageCompareTool({ initialFiles }: ToolProps) {
  const [fileA, setFileA] = useState<File | null>(initialFiles?.[0] ?? null);
  const [fileB, setFileB] = useState<File | null>(initialFiles?.[1] ?? null);
  const [urlA, setUrlA] = useState<string | null>(null);
  const [urlB, setUrlB] = useState<string | null>(null);
  const [mode, setMode] = useState<'slider' | 'diff'>('slider');
  const [split, setSplit] = useState(50);
  const [diffPct, setDiffPct] = useState<number | null>(null);
  const diffCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fileA) return;
    const u = URL.createObjectURL(fileA);
    setUrlA(u);
    return () => URL.revokeObjectURL(u);
  }, [fileA]);

  useEffect(() => {
    if (!fileB) return;
    const u = URL.createObjectURL(fileB);
    setUrlB(u);
    return () => URL.revokeObjectURL(u);
  }, [fileB]);

  useEffect(() => {
    if (mode !== 'diff' || !fileA || !fileB) return;
    void (async () => {
      const [imgA, imgB] = await Promise.all([loadImageElement(fileA), loadImageElement(fileB)]);
      const w = Math.max(imgA.naturalWidth, imgB.naturalWidth);
      const h = Math.max(imgA.naturalHeight, imgB.naturalHeight);
      const cA = document.createElement('canvas');
      const cB = document.createElement('canvas');
      cA.width = cB.width = w;
      cA.height = cB.height = h;
      const ctxA = cA.getContext('2d')!;
      const ctxB = cB.getContext('2d')!;
      ctxA.drawImage(imgA, 0, 0, w, h);
      ctxB.drawImage(imgB, 0, 0, w, h);
      const dA = ctxA.getImageData(0, 0, w, h).data;
      const dB = ctxB.getImageData(0, 0, w, h).data;

      const outCanvas = diffCanvasRef.current;
      if (!outCanvas) return;
      outCanvas.width = w;
      outCanvas.height = h;
      const octx = outCanvas.getContext('2d')!;
      const out = octx.createImageData(w, h);
      let diffCount = 0;

      for (let i = 0; i < dA.length; i += 4) {
        const delta =
          Math.abs(dA[i] - dB[i]) +
          Math.abs(dA[i + 1] - dB[i + 1]) +
          Math.abs(dA[i + 2] - dB[i + 2]);
        if (delta > 15) {
          diffCount++;
          out.data[i] = 239;
          out.data[i + 1] = 68;
          out.data[i + 2] = 68;
          out.data[i + 3] = 255;
        } else {
          const gray = Math.round((dA[i] + dA[i + 1] + dA[i + 2]) / 3) * 0.35;
          out.data[i] = gray;
          out.data[i + 1] = gray;
          out.data[i + 2] = gray;
          out.data[i + 3] = 255;
        }
      }
      octx.putImageData(out, 0, 0);
      setDiffPct((diffCount / (w * h)) * 100);
    })();
  }, [mode, fileA, fileB]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-3.5">
          <FileDropzone
            accept="image/*"
            compact
            onFiles={(f) => setFileA(f[0])}
            label={fileA ? `Image A: ${fileA.name}` : 'Drop Image A (Before)'}
          />
        </Card>
        <Card className="p-3.5">
          <FileDropzone
            accept="image/*"
            compact
            onFiles={(f) => setFileB(f[0])}
            label={fileB ? `Image B: ${fileB.name}` : 'Drop Image B (After)'}
          />
        </Card>
      </div>

      {urlA && urlB && (
        <>
          <Card className="flex flex-wrap items-center gap-3 p-3 text-xs">
            <Button size="sm" variant={mode === 'slider' ? 'primary' : 'secondary'} onClick={() => setMode('slider')}>
              Split Slider
            </Button>
            <Button size="sm" variant={mode === 'diff' ? 'primary' : 'secondary'} onClick={() => setMode('diff')}>
              Pixel Difference Map
            </Button>
            {mode === 'slider' && (
              <label className="flex items-center gap-2 ml-2">
                <span className="text-muted">Split:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={split}
                  onChange={(e) => setSplit(Number(e.target.value))}
                  className="w-40 accent-accent"
                />
                <span className="font-mono">{split}%</span>
              </label>
            )}
            {mode === 'diff' && diffPct !== null && (
              <span className="ml-auto font-mono font-semibold text-fg">
                {diffPct.toFixed(2)}% pixels differ
              </span>
            )}
          </Card>

          <Card className="flex items-center justify-center overflow-hidden bg-surface-2/40 p-4">
            {mode === 'slider' ? (
              <div className="relative inline-block max-h-[65vh] overflow-hidden rounded border border-border select-none">
                <img src={urlB} alt="After" className="block max-h-[65vh] max-w-full object-contain" />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
                >
                  <img src={urlA} alt="Before" className="block h-full w-full object-contain" />
                </div>
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-accent shadow"
                  style={{ left: `${split}%` }}
                />
              </div>
            ) : (
              <canvas ref={diffCanvasRef} className="max-h-[65vh] max-w-full rounded border border-border" />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
