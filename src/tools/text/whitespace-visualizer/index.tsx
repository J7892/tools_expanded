import { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { Button, Card, CopyButton, StatCard } from '@/components/ui/primitives';

const SPECIAL_NAMES: Record<number, { badge: string; label: string; suspicious?: boolean }> = {
  0x0009: { badge: '⇥', label: 'Tab (U+0009)' },
  0x000a: { badge: '↵', label: 'LF (U+000A)' },
  0x000d: { badge: '␍', label: 'CR (U+000D)' },
  0x0020: { badge: '·', label: 'Space (U+0020)' },
  0x00a0: { badge: 'NBSP', label: 'Non-Breaking Space (U+00A0)', suspicious: true },
  0x200b: { badge: 'ZWSP', label: 'Zero-Width Space (U+200B)', suspicious: true },
  0x200c: { badge: 'ZWNJ', label: 'Zero-Width Non-Joiner (U+200C)', suspicious: true },
  0x200d: { badge: 'ZWJ', label: 'Zero-Width Joiner (U+200D)', suspicious: true },
  0x200e: { badge: 'LRM', label: 'Left-to-Right Mark (U+200E)', suspicious: true },
  0x200f: { badge: 'RLM', label: 'Right-to-Left Mark (U+200F)', suspicious: true },
  0x202e: { badge: 'RLO', label: 'Right-to-Left Override (U+202E)', suspicious: true },
  0xfeff: { badge: 'BOM', label: 'Byte Order Mark (U+FEFF)', suspicious: true },
};

export default function WhitespaceVisualizerTool({ initialFiles }: ToolProps) {
  const [text, setText] = useState(
    'Hello\u200bWorld\twith\u00a0hidden\ufeffcharacters!\r\nSecond line with trailing spaces   '
  );

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setText);
  }, [initialFiles]);

  const analysis = useMemo(() => {
    const counts = new Map<string, number>();
    let hiddenCount = 0;
    let tabCount = 0;
    let crlfCount = 0;

    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code === 0x000d && text.charCodeAt(i + 1) === 0x000a) crlfCount++;
      if (code === 0x0009) tabCount++;
      const info = SPECIAL_NAMES[code];
      if (info?.suspicious) {
        hiddenCount++;
        counts.set(info.label, (counts.get(info.label) ?? 0) + 1);
      } else if ((code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) || (code >= 0x2000 && code <= 0x206f)) {
        hiddenCount++;
        const lbl = `Control / Format (U+${code.toString(16).toUpperCase().padStart(4, '0')})`;
        counts.set(lbl, (counts.get(lbl) ?? 0) + 1);
      }
    }
    return {
      hiddenCount,
      tabCount,
      crlfCount,
      breakdown: Array.from(counts.entries()),
    };
  }, [text]);

  const sanitized = useMemo(
    () =>
      text
        .replace(/\r\n/g, '\n')
        .replace(/\u00a0/g, ' ')
        .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, '')
        .replace(/[ \t]+$/gm, ''),
    [text]
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Hidden / Zero-Width" value={analysis.hiddenCount} />
        <StatCard label="Tabs" value={analysis.tabCount} />
        <StatCard label="CRLF Endings" value={analysis.crlfCount} />
        <StatCard label="Total Code Units" value={text.length} />
      </div>

      <Card className="flex flex-wrap items-center gap-2 p-3">
        <Button size="sm" variant="primary" onClick={() => setText(sanitized)}>
          <Sparkles className="size-3.5" />
          Sanitize Hidden Chars &amp; Trailing Spaces
        </Button>
        <CopyButton text={sanitized} label="Copy Sanitized" className="ml-auto" />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">Raw Input</div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="min-h-[280px] w-full resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"
          />
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            Visualized Characters
          </div>
          <div className="min-h-[280px] whitespace-pre-wrap break-all bg-surface-2/30 p-3.5 font-mono text-xs leading-7 text-fg">
            {Array.from(text).map((ch, idx) => {
              const code = ch.codePointAt(0) ?? 0;
              const info = SPECIAL_NAMES[code];
              if (info?.suspicious) {
                return (
                  <span
                    key={idx}
                    title={info.label}
                    className="mx-0.5 inline-block rounded bg-danger/15 px-1 text-[10px] font-semibold text-danger"
                  >
                    {info.badge}
                  </span>
                );
              }
              if (code === 0x000a) {
                return (
                  <span key={idx}>
                    <span className="text-muted/60">↵</span>
                    {'\n'}
                  </span>
                );
              }
              if (info) {
                return (
                  <span key={idx} title={info.label} className="text-accent/70">
                    {info.badge}
                  </span>
                );
              }
              return <span key={idx}>{ch}</span>;
            })}
          </div>
        </Card>
      </div>

      {analysis.breakdown.length > 0 && (
        <Card className="p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Suspicious / Invisible Characters Found
          </h2>
          <div className="flex flex-wrap gap-2">
            {analysis.breakdown.map(([lbl, cnt]) => (
              <span
                key={lbl}
                className="rounded-md border border-danger/30 bg-danger/10 px-2.5 py-1 font-mono text-xs text-danger"
              >
                {lbl} × {cnt}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
