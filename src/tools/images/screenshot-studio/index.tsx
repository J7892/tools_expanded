import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type FrameStyle = 'macos' | 'browser' | 'windows' | 'minimal';

const BACKDROPS = [
  { id: 'ocean', label: 'Ocean', c1: '#0ea5e9', c2: '#6366f1' },
  { id: 'sunset', label: 'Sunset', c1: '#f97316', c2: '#ec4899' },
  { id: 'mint', label: 'Mint', c1: '#10b981', c2: '#06b6d4' },
  { id: 'slate', label: 'Slate', c1: '#1e293b', c2: '#0f172a' },
  { id: 'paper', label: 'Light Gray', c1: '#e2e8f0', c2: '#cbd5e1' },
  { id: 'amber', label: 'Gold', c1: '#f59e0b', c2: '#ef4444' },
];

export default function ScreenshotStudioTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [frame, setFrame] = useState<FrameStyle>((initialPreset?.frame as FrameStyle) ?? 'macos');
  const [backdropId, setBackdropId] = useState('ocean');
  const [padding, setPadding] = useState(64);
  const [radius, setRadius] = useState(14);
  const [shadow, setShadow] = useState(40);
  const [darkChrome, setDarkChrome] = useState(true);
  const [titleText, setTitleText] = useState('localkit.local');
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

    const barH = frame === 'minimal' ? 0 : 40;
    const winW = imgEl.naturalWidth;
    const winH = imgEl.naturalHeight + barH;
    const outW = winW + padding * 2;
    const outH = winH + padding * 2;

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;

    const bg = BACKDROPS.find((b) => b.id === backdropId) ?? BACKDROPS[0];
    const grad = ctx.createLinearGradient(0, 0, outW, outH);
    grad.addColorStop(0, bg.c1);
    grad.addColorStop(1, bg.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, outW, outH);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = shadow;
    ctx.shadowOffsetY = Math.round(shadow * 0.45);
    ctx.fillStyle = darkChrome ? '#0f172a' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(padding, padding, winW, winH, radius);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padding, padding, winW, winH, radius);
    ctx.clip();

    if (barH > 0) {
      ctx.fillStyle = darkChrome ? '#1e293b' : '#f1f5f9';
      ctx.fillRect(padding, padding, winW, barH);
      ctx.fillStyle = darkChrome ? '#334155' : '#e2e8f0';
      ctx.fillRect(padding, padding + barH - 1, winW, 1);

      if (frame === 'macos' || frame === 'browser') {
        ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(padding + 22 + i * 20, padding + barH / 2, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (frame === 'windows') {
        ctx.strokeStyle = darkChrome ? '#94a3b8' : '#475569';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(padding + winW - 86, padding + barH / 2);
        ctx.lineTo(padding + winW - 76, padding + barH / 2);
        ctx.stroke();
        ctx.strokeRect(padding + winW - 58, padding + barH / 2 - 5, 10, 10);
        ctx.beginPath();
        ctx.moveTo(padding + winW - 30, padding + barH / 2 - 5);
        ctx.lineTo(padding + winW - 20, padding + barH / 2 + 5);
        ctx.moveTo(padding + winW - 20, padding + barH / 2 - 5);
        ctx.lineTo(padding + winW - 30, padding + barH / 2 + 5);
        ctx.stroke();
      }

      if (frame === 'browser') {
        const urlW = Math.min(360, winW * 0.45);
        const ux = padding + (winW - urlW) / 2;
        ctx.fillStyle = darkChrome ? '#0f172a' : '#ffffff';
        ctx.beginPath();
        ctx.roundRect(ux, padding + 8, urlW, 24, 6);
        ctx.fill();
        ctx.fillStyle = darkChrome ? '#94a3b8' : '#64748b';
        ctx.font = '500 12px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(titleText, padding + winW / 2, padding + 20);
      } else if (titleText) {
        ctx.fillStyle = darkChrome ? '#cbd5e1' : '#475569';
        ctx.font = '600 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(titleText, padding + winW / 2, padding + barH / 2);
      }
    }

    ctx.drawImage(imgEl, padding, padding + barH);
    ctx.restore();
  }, [imgEl, frame, backdropId, padding, radius, shadow, darkChrome, titleText]);

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a screenshot to frame"
        sublabel="macOS, browser, Windows, or minimal shadow framing"
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
      <Card className="p-4 space-y-4 self-start text-xs">
        <div className="space-y-1.5">
          <div className="font-medium text-muted">Window Frame</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['macos', 'browser', 'windows', 'minimal'] as FrameStyle[]).map((f) => (
              <Button
                key={f}
                size="sm"
                variant={frame === f ? 'primary' : 'secondary'}
                onClick={() => setFrame(f)}
                className="capitalize"
              >
                {f}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="font-medium text-muted">Backdrop</div>
          <div className="grid grid-cols-3 gap-1.5">
            {BACKDROPS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBackdropId(b.id)}
                className={`h-8 rounded-lg border cursor-pointer ${
                  backdropId === b.id ? 'ring-2 ring-accent border-accent' : 'border-border'
                }`}
                style={{ background: `linear-gradient(135deg, ${b.c1}, ${b.c2})` }}
                title={b.label}
              />
            ))}
          </div>
        </div>

        {frame !== 'minimal' && (
          <>
            <label className="block space-y-1">
              <span className="font-medium text-muted">Title / URL</span>
              <input
                value={titleText}
                onChange={(e) => setTitleText(e.target.value)}
                className="h-8 w-full rounded border border-border bg-bg px-2 text-fg"
              />
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={darkChrome}
                onChange={(e) => setDarkChrome(e.target.checked)}
                className="accent-accent"
              />
              <span>Dark window chrome</span>
            </label>
          </>
        )}

        {[
          { label: 'Padding', val: padding, set: setPadding, min: 0, max: 160 },
          { label: 'Corner Radius', val: radius, set: setRadius, min: 0, max: 32 },
          { label: 'Shadow Blur', val: shadow, set: setShadow, min: 0, max: 90 },
        ].map((s) => (
          <label key={s.label} className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">{s.label}</span>
              <span className="font-mono">{s.val}px</span>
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

        <Button
          variant="primary"
          className="w-full"
          onClick={() =>
            canvasRef.current?.toBlob(
              (b) => b && downloadBlob(b, replaceExt(file.name, 'mockup.png')),
              'image/png'
            )
          }
        >
          <Download className="size-4" />
          Export PNG
        </Button>
        <Button size="sm" variant="ghost" className="w-full" onClick={() => setFile(null)}>
          Change Screenshot
        </Button>
      </Card>

      <Card className="flex items-center justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas ref={canvasRef} className="max-h-[72vh] max-w-full rounded-lg shadow-sm" />
      </Card>
    </div>
  );
}
