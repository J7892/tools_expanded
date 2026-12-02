import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, Sparkles } from 'lucide-react';
import { buildSearchIndex, type SearchableEntry } from '@/registry';
import { CATEGORY_MAP } from '@/registry/types';
import { cn } from '@/components/ui/primitives';

export function CommandPalette({
  open,
  onClose,
  disabledSet,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  disabledSet: Set<string>;
  onSelect: (toolId: string, presetId?: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo(() => buildSearchIndex(disabledSet), [disabledSet]);

  const results = useMemo<SearchableEntry[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return index.filter((e) => e.kind === 'tool').slice(0, 12);
    }
    const tokens = q.split(/\s+/);
    const scored: Array<{ entry: SearchableEntry; score: number }> = [];
    for (const entry of index) {
      if (!tokens.every((tok) => entry.searchText.includes(tok))) continue;
      const titleLower = entry.title.toLowerCase();
      let score = entry.kind === 'tool' ? 10 : 5;
      if (titleLower === q) score += 100;
      else if (titleLower.startsWith(q)) score += 40;
      else if (titleLower.includes(q)) score += 20;
      scored.push({ entry, score });
    }
    return scored
      .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
      .slice(0, 18)
      .map((s) => s.entry);
  }, [index, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const choose = (entry: SearchableEntry) => {
    onSelect(entry.tool.id, entry.preset?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                choose(results[activeIndex]);
              }
            }}
            placeholder="Search tools or presets (e.g. jpg to png, remove exif, snake_case, merge pdf)…"
            className="w-full bg-transparent text-sm text-fg placeholder:text-muted focus:outline-none"
          />
          <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted">
              No matching tools or presets for “{query}”.
            </div>
          ) : (
            results.map((entry, idx) => {
              const Icon = entry.tool.icon;
              const cat = CATEGORY_MAP[entry.tool.category];
              const active = idx === activeIndex;
              return (
                <button
                  key={`${entry.kind}:${entry.tool.id}:${entry.preset?.id ?? ''}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => choose(entry)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer',
                    active ? 'bg-surface-2' : 'hover:bg-surface-2/60'
                  )}
                >
                  <div
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-lg',
                      cat.accentClass
                    )}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-fg">{entry.title}</span>
                      {entry.kind === 'preset' && (
                        <span className="inline-flex items-center gap-1 rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                          <Sparkles className="size-2.5" />
                          Preset
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted">{entry.subtitle}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted">{cat.name}</span>
                  {active && <CornerDownLeft className="size-3.5 shrink-0 text-muted" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
