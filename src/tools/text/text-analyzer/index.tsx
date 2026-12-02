import { useEffect, useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { analyzeText } from '@/lib/text-engines';
import { formatBytes } from '@/lib/handoff';
import { Card, StatCard } from '@/components/ui/primitives';

function fmtDuration(sec: number): string {
  if (sec === 0) return '0s';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

export default function TextAnalyzerTool({ initialFiles }: ToolProps) {
  const [text, setText] = useState(
    'Paste or type any article, note, or document here to inspect word counts, character counts, reading time, and frequent terms — all computed instantaneously in your browser.'
  );

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setText);
  }, [initialFiles]);

  const stats = useMemo(() => analyzeText(text), [text]);
  const maxFreq = stats.topWords[0]?.count ?? 1;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Words" value={stats.words.toLocaleString()} sub={`${stats.uniqueWords} unique`} />
        <StatCard
          label="Characters"
          value={stats.characters.toLocaleString()}
          sub={`${stats.charactersNoSpaces.toLocaleString()} no spaces`}
        />
        <StatCard
          label="Structure"
          value={`${stats.sentences} sent.`}
          sub={`${stats.paragraphs} para · ${stats.lines} lines`}
        />
        <StatCard
          label="Reading Time"
          value={fmtDuration(stats.readingTimeSec)}
          sub={`Speak: ${fmtDuration(stats.speakingTimeSec)} · ${formatBytes(stats.bytes)}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
            Text Input
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste text…"
            className="min-h-[320px] w-full flex-1 resize-y bg-transparent p-3.5 text-sm leading-relaxed text-fg focus:outline-none"
          />
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Top Terms
          </h2>
          {stats.topWords.length === 0 ? (
            <p className="text-xs text-muted">Enter text to see word frequency.</p>
          ) : (
            <div className="space-y-2">
              {stats.topWords.map(({ word, count }) => (
                <div key={word} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-fg">{word}</span>
                    <span className="font-mono text-muted">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(8, (count / maxFreq) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
