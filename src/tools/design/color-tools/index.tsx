import { useMemo, useState } from 'react';
import {
  contrastRatio,
  generateScale,
  hexToRgb,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
  rgbToOklch,
} from '@/lib/color';
import { Card, CopyButton } from '@/components/ui/primitives';

export default function ColorToolsTool() {
  const [hexInput, setHexInput] = useState('#2563eb');
  const rgb = useMemo(() => hexToRgb(hexInput) ?? { r: 37, g: 99, b: 235 }, [hexInput]);
  const validHex = useMemo(() => rgbToHex(rgb), [rgb]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const oklch = useMemo(() => rgbToOklch(rgb), [rgb]);

  const vsWhite = contrastRatio(rgb, { r: 255, g: 255, b: 255 });
  const vsBlack = contrastRatio(rgb, { r: 0, g: 0, b: 0 });
  const scale = useMemo(() => generateScale(validHex), [validHex]);

  const harmonies = useMemo(() => {
    const mk = (deg: number) => rgbToHex(hslToRgb({ h: (hsl.h + deg) % 360, s: hsl.s, l: hsl.l }));
    return [
      { label: 'Complementary', colors: [validHex, mk(180)] },
      { label: 'Analogous', colors: [mk(330), validHex, mk(30)] },
      { label: 'Triadic', colors: [validHex, mk(120), mk(240)] },
    ];
  }, [validHex, hsl]);

  const formats = [
    { label: 'HEX', value: validHex.toUpperCase() },
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: 'OKLCH', value: `oklch(${oklch.l} ${oklch.c} ${oklch.h})` },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-4 space-y-4">
          <div
            className="flex h-36 items-end justify-between rounded-xl border border-border p-3.5"
            style={{ backgroundColor: validHex }}
          >
            <span
              className="rounded-md px-2 py-0.5 font-mono text-xs font-semibold"
              style={{
                color: vsWhite >= vsBlack ? '#ffffff' : '#0f172a',
                backgroundColor: vsWhite >= vsBlack ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.45)',
              }}
            >
              {validHex.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="color"
              value={validHex}
              onChange={(e) => setHexInput(e.target.value)}
              className="h-10 w-14 rounded-lg border border-border bg-bg p-1 cursor-pointer"
            />
            <input
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              placeholder="#2563eb"
              className="h-10 flex-1 rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-bg p-2.5">
              <div className="text-muted">Contrast vs White</div>
              <div className="mt-0.5 font-mono font-semibold text-fg">
                {vsWhite.toFixed(2)}:1{' '}
                <span className={vsWhite >= 4.5 ? 'text-success' : 'text-warn'}>
                  {vsWhite >= 7 ? 'AAA' : vsWhite >= 4.5 ? 'AA' : 'Fail'}
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-bg p-2.5">
              <div className="text-muted">Contrast vs Black</div>
              <div className="mt-0.5 font-mono font-semibold text-fg">
                {vsBlack.toFixed(2)}:1{' '}
                <span className={vsBlack >= 4.5 ? 'text-success' : 'text-warn'}>
                  {vsBlack >= 7 ? 'AAA' : vsBlack >= 4.5 ? 'AA' : 'Fail'}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Color Formats
          </h2>
          <div className="space-y-2">
            {formats.map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-3 rounded-lg border border-border bg-bg px-3 py-2"
              >
                <span className="w-14 text-xs font-semibold text-muted">{f.label}</span>
                <code className="flex-1 font-mono text-xs text-fg">{f.value}</code>
                <CopyButton text={f.value} />
              </div>
            ))}
          </div>

          <h2 className="pt-2 text-xs font-semibold uppercase tracking-wider text-muted">
            Harmonies
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {harmonies.map((h) => (
              <div key={h.label} className="space-y-1.5">
                <div className="text-xs text-muted">{h.label}</div>
                <div className="flex overflow-hidden rounded-lg border border-border">
                  {h.colors.map((c, idx) => (
                    <button
                      key={`${c}-${idx}`}
                      type="button"
                      onClick={() => setHexInput(c)}
                      title={`Select ${c}`}
                      style={{ backgroundColor: c }}
                      className="h-9 flex-1 cursor-pointer"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Tints &amp; Shades Scale (50 – 950)
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-11">
          {scale.map(({ step, hex }) => (
            <button
              key={step}
              type="button"
              onClick={() => {
                setHexInput(hex);
                void navigator.clipboard?.writeText(hex);
              }}
              className="group space-y-1 text-left cursor-pointer"
              title={`Click to select & copy ${hex}`}
            >
              <div
                className="h-12 w-full rounded-lg border border-border/60 transition-transform group-hover:scale-[1.03]"
                style={{ backgroundColor: hex }}
              />
              <div className="text-[11px] font-semibold text-fg">{step}</div>
              <div className="font-mono text-[10px] text-muted">{hex}</div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
