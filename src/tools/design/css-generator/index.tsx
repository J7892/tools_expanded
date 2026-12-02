import { useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

type CssMode = 'glass' | 'brutal' | 'blob' | 'clip';

const CLIP_SHAPES: Record<string, string> = {
  Hexagon: 'polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)',
  Diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
  Chevron: 'polygon(75% 0%, 100% 50%, 75% 100%, 0% 100%, 25% 50%, 0% 0%)',
  Star: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
  Message: 'polygon(0% 0%, 100% 0%, 100% 75%, 75% 75%, 75% 100%, 50% 75%, 0% 75%)',
};

export default function CssGeneratorTool({ initialPreset }: ToolProps) {
  const [mode, setMode] = useState<CssMode>((initialPreset?.mode as CssMode) ?? 'glass');
  const [blur, setBlur] = useState(14);
  const [alpha, setAlpha] = useState(0.24);
  const [offset, setOffset] = useState(6);
  const [blob, setBlob] = useState([62, 38, 70, 30, 44, 56, 36, 64]);
  const [clipName, setClipName] = useState('Hexagon');

  const cssCode = useMemo(() => {
    if (mode === 'glass') {
      return `background: rgba(255, 255, 255, ${alpha});\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid rgba(255, 255, 255, 0.35);\nborder-radius: 16px;`;
    }
    if (mode === 'brutal') {
      return `background: #fde047;\ncolor: #0f172a;\nborder: 2px solid #0f172a;\nborder-radius: 8px;\nbox-shadow: ${offset}px ${offset}px 0 #0f172a;`;
    }
    if (mode === 'blob') {
      const r = `${blob[0]}% ${blob[1]}% ${blob[2]}% ${blob[3]}% / ${blob[4]}% ${blob[5]}% ${blob[6]}% ${blob[7]}%`;
      return `border-radius: ${r};`;
    }
    return `clip-path: ${CLIP_SHAPES[clipName]};`;
  }, [mode, blur, alpha, offset, blob, clipName]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'glass', label: 'Glassmorphism' },
          { id: 'brutal', label: 'Neo-Brutalism' },
          { id: 'blob', label: 'Organic Blob' },
          { id: 'clip', label: 'Clip-Path' },
        ].map((m) => (
          <Button
            key={m.id}
            size="sm"
            variant={mode === m.id ? 'primary' : 'secondary'}
            onClick={() => setMode(m.id as CssMode)}
          >
            {m.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="p-4 space-y-4 self-start text-xs">
          {mode === 'glass' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-muted">Blur</span><span className="font-mono">{blur}px</span></div>
                <input type="range" min={2} max={32} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full accent-accent" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-muted">Frost Opacity</span><span className="font-mono">{Math.round(alpha * 100)}%</span></div>
                <input type="range" min={0.05} max={0.65} step={0.02} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full accent-accent" />
              </label>
            </>
          )}
          {mode === 'brutal' && (
            <label className="block space-y-1">
              <div className="flex justify-between"><span className="text-muted">Hard Offset</span><span className="font-mono">{offset}px</span></div>
              <input type="range" min={2} max={14} value={offset} onChange={(e) => setOffset(Number(e.target.value))} className="w-full accent-accent" />
            </label>
          )}
          {mode === 'blob' && (
            <Button
              size="sm"
              variant="primary"
              className="w-full"
              onClick={() => {
                const rand = () => 25 + Math.floor(Math.random() * 55);
                const a = rand(), b = rand(), c = rand(), d = rand();
                setBlob([a, 100 - a, b, 100 - b, c, d, 100 - d, 100 - c]);
              }}
            >
              Randomize Blob Shape
            </Button>
          )}
          {mode === 'clip' && (
            <div className="grid grid-cols-2 gap-1.5">
              {Object.keys(CLIP_SHAPES).map((name) => (
                <Button
                  key={name}
                  size="sm"
                  variant={clipName === name ? 'primary' : 'secondary'}
                  onClick={() => setClipName(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card
            className="flex h-64 items-center justify-center p-6"
            style={
              mode === 'glass'
                ? { background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6, #ec4899)' }
                : undefined
            }
          >
            {mode === 'glass' && (
              <div
                className="flex h-36 w-64 items-center justify-center rounded-2xl border border-white/35 text-sm font-semibold text-white"
                style={{ backgroundColor: `rgba(255,255,255,${alpha})`, backdropFilter: `blur(${blur}px)` }}
              >
                Frosted Glass Card
              </div>
            )}
            {mode === 'brutal' && (
              <div
                className="rounded-lg border-2 border-slate-900 bg-yellow-300 px-6 py-4 text-sm font-black text-slate-900"
                style={{ boxShadow: `${offset}px ${offset}px 0 #0f172a` }}
              >
                NEO-BRUTAL BUTTON
              </div>
            )}
            {mode === 'blob' && (
              <div
                className="size-44 bg-gradient-to-br from-sky-500 to-indigo-600 transition-all duration-300"
                style={{
                  borderRadius: `${blob[0]}% ${blob[1]}% ${blob[2]}% ${blob[3]}% / ${blob[4]}% ${blob[5]}% ${blob[6]}% ${blob[7]}%`,
                }}
              />
            )}
            {mode === 'clip' && (
              <div
                className="size-44 bg-gradient-to-br from-emerald-400 to-cyan-600"
                style={{ clipPath: CLIP_SHAPES[clipName] }}
              />
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              <span>CSS Snippet</span>
              <CopyButton text={cssCode} />
            </div>
            <pre className="p-3.5 font-mono text-xs text-fg whitespace-pre-wrap">{cssCode}</pre>
          </Card>
        </div>
      </div>
    </div>
  );
}
