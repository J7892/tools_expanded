import { useEffect, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { parseOpenTypeNames } from '@/lib/design';
import { formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

const GLYPHS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+[]{}|;:\'",.<>?/`~£€¥©®™±×÷';

export default function FontInspectorTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [familyName, setFamilyName] = useState<string | null>(null);
  const [meta, setMeta] = useState<Record<string, string>>({});
  const [sample, setSample] = useState('Sphinx of black quartz, judge my vow. 0123456789');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setFamilyName(null);
      setMeta({});
      return;
    }
    let loadedFace: FontFace | null = null;
    setError(null);
    void (async () => {
      try {
        const ab = await file.arrayBuffer();
        setMeta(parseOpenTypeNames(new Uint8Array(ab)));
        const uniqueFamily = `LocalKitFont_${Date.now()}`;
        const face = new FontFace(uniqueFamily, ab);
        loadedFace = await face.load();
        document.fonts.add(loadedFace);
        setFamilyName(uniqueFamily);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Browser could not load this font file.');
      }
    })();
    return () => {
      if (loadedFace) document.fonts.delete(loadedFace);
    };
  }, [file]);

  if (!file) {
    return (
      <FileDropzone
        accept=".ttf,.otf,.woff,.woff2,font/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a local font file (.ttf, .otf, .woff, .woff2)"
        sublabel="Loaded in-memory via FontFace API — zero external requests"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
        <div>
          <div className="text-sm font-semibold text-fg">{meta['Full Name'] || file.name}</div>
          <div className="text-muted">
            {file.name} · {formatBytes(file.size)}
            {meta.Version ? ` · ${meta.Version}` : ''}
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
          Open another font
        </Button>
      </Card>

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger">
          {error}
        </div>
      )}

      {Object.keys(meta).length > 0 && (
        <Card className="p-4">
          <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {Object.entries(meta).map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-bg p-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="mt-0.5 font-medium text-fg break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {familyName && (
        <>
          <Card className="p-4 space-y-4">
            <input
              value={sample}
              onChange={(e) => setSample(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
            />
            <div className="space-y-3 overflow-hidden" style={{ fontFamily: `"${familyName}", sans-serif` }}>
              {[48, 36, 28, 20, 16, 13].map((px) => (
                <div key={px} className="flex items-baseline gap-3 border-b border-border/50 pb-2">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted">{px}px</span>
                  <div className="truncate text-fg" style={{ fontSize: `${px}px`, lineHeight: 1.25 }}>
                    {sample}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Glyph Specimen</h2>
            <div
              className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 md:grid-cols-16"
              style={{ fontFamily: `"${familyName}", sans-serif` }}
            >
              {Array.from(GLYPHS).map((ch, idx) => (
                <div
                  key={idx}
                  className="flex h-11 items-center justify-center rounded border border-border bg-bg text-xl text-fg"
                  title={`U+${ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`}
                >
                  {ch}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
