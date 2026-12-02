import { useEffect, useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { extractDominantColors, type DominantColor } from '@/lib/image-palette';
import { rgbToOklch } from '@/lib/color';
import { Button, Card, CopyButton, FileDropzone } from '@/components/ui/primitives';

export default function ColorExtractorTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [count, setCount] = useState(8);
  const [colors, setColors] = useState<DominantColor[]>([]);

  useEffect(() => {
    if (!file) {
      setColors([]);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    void loadImageElement(file).then((img) => {
      // Sample down to max 200px wide for instant deterministic clustering
      const maxDim = 200;
      const s = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * s));
      c.height = Math.max(1, Math.round(img.naturalHeight * s));
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, c.width, c.height);
      setColors(extractDominantColors(ctx.getImageData(0, 0, c.width, c.height).data, count));
    });

    return () => URL.revokeObjectURL(url);
  }, [file, count]);

  const cssVars = useMemo(
    () =>
      `:root {\n${colors.map((c, i) => `  --palette-${i + 1}: ${c.hex};`).join('\n')}\n}`,
    [colors]
  );

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to extract its dominant color palette"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        <label className="flex items-center gap-2">
          <span className="text-muted">Colors:</span>
          <input
            type="range"
            min={3}
            max={12}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-28 accent-accent"
          />
          <span className="font-mono text-fg">{count}</span>
        </label>
        <div className="ml-auto flex gap-2">
          <CopyButton text={colors.map((c) => c.hex).join(', ')} label="Copy HEX List" />
          <CopyButton text={cssVars} label="Copy CSS Vars" />
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New Image
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        {previewUrl && (
          <Card className="flex items-center justify-center bg-surface-2/40 p-4">
            <img src={previewUrl} alt="Source" className="max-h-80 rounded-lg object-contain" />
          </Card>
        )}

        <Card className="divide-y divide-border overflow-hidden">
          {colors.map((c) => {
            const ok = rgbToOklch(c.rgb);
            return (
              <div key={c.hex} className="flex items-center gap-3 px-4 py-2.5 text-xs">
                <div
                  className="size-9 shrink-0 rounded-lg border border-border"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-mono font-semibold text-fg">{c.hex.toUpperCase()}</div>
                  <div className="font-mono text-[11px] text-muted">
                    rgb({c.rgb.r}, {c.rgb.g}, {c.rgb.b}) · oklch({ok.l} {ok.c} {ok.h})
                  </div>
                </div>
                <span className="font-mono text-muted">{Math.round(c.share * 100)}%</span>
                <CopyButton text={c.hex} label="" />
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
