import { useEffect, useState } from 'react';
import { ArrowRight, File as FileIcon, ShieldCheck, Star, X } from 'lucide-react';
import { ALL_TOOLS, getToolsForFileKind, getToolsInCategory } from '@/registry';
import { CATEGORIES, CATEGORY_MAP, type CategoryId, type ToolDefinition } from '@/registry/types';
import { sniffFile, type SniffResult } from '@/lib/file-sniff';
import { formatBytes, setFileHandoff } from '@/lib/handoff';
import { Button, Card, FileDropzone, cn } from '@/components/ui/primitives';

export function HomeView({
  favorites,
  disabledSet,
  onOpenTool,
  onOpenCategory,
  onToggleFavorite,
}: {
  favorites: string[];
  disabledSet: Set<string>;
  onOpenTool: (toolId: string, presetId?: string) => void;
  onOpenCategory: (category: CategoryId) => void;
  onToggleFavorite: (toolId: string) => void;
}) {
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [sniffed, setSniffed] = useState<SniffResult | null>(null);

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setDroppedFiles(files);
    const first = await sniffFile(files[0]);
    setSniffed(first);
  };

  // Support Cmd+V paste anywhere on HomeView
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length > 0) {
        e.preventDefault();
        void handleFiles(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const compatibleTools = sniffed
    ? getToolsForFileKind(sniffed.kind, droppedFiles.length > 1, disabledSet)
    : [];

  const launchWithFiles = (tool: ToolDefinition) => {
    setFileHandoff(tool.id, droppedFiles);
    onOpenTool(tool.id);
  };

  const visibleTools = ALL_TOOLS.filter((t) => !disabledSet.has(t.id));
  const favoriteTools = favorites
    .map((id) => visibleTools.find((t) => t.id === id))
    .filter((t): t is ToolDefinition => Boolean(t));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
      {/* Compact Hero + Universal Dropzone */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
            <ShieldCheck className="size-3.5" />
            Zero uploads · Local-only processing
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            Your private local toolbox.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted">
            {visibleTools.length} consolidated tools running entirely inside this browser tab.
            No analytics, no third-party scripts, no background uploads, and zero IndexedDB file
            tracking.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-fg">
                ⌘K
              </kbd>
              Search tools &amp; presets
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-fg">
                ⌘V
              </kbd>
              Paste image or file
            </span>
          </div>
        </div>

        <Card className="p-4">
          {droppedFiles.length === 0 ? (
            <FileDropzone
              multiple
              onFiles={(f) => void handleFiles(f)}
              label="Universal Dropzone — drop any file(s)"
              sublabel="Auto-detects PNG, JPEG, WebP, PDF, CSV, JSON, ZIP, and text via magic bytes"
            />
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <FileIcon className="size-4 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-fg">
                      {droppedFiles.length === 1
                        ? droppedFiles[0].name
                        : `${droppedFiles.length} files selected`}
                    </div>
                    <div className="text-xs text-muted">
                      {sniffed?.format ?? 'Detecting…'} ·{' '}
                      {formatBytes(droppedFiles.reduce((s, f) => s + f.size, 0))}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDroppedFiles([]);
                    setSniffed(null);
                  }}
                >
                  <X className="size-4" />
                </Button>
              </div>
              <div className="text-xs font-medium text-muted">Open directly in:</div>
              <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                {compatibleTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => launchWithFiles(tool)}
                      className="flex items-center gap-2 rounded-lg border border-border bg-bg px-2.5 py-2 text-left text-xs font-medium text-fg transition-colors hover:border-accent hover:bg-surface-2 cursor-pointer"
                    >
                      <Icon className="size-3.5 shrink-0 text-accent" />
                      <span className="truncate flex-1">{tool.name}</span>
                      <ArrowRight className="size-3 shrink-0 text-muted" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Favorites */}
      {favoriteTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Favorites</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite
                onOpen={() => onOpenTool(tool.id)}
                onToggleFavorite={() => onToggleFavorite(tool.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Categories</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.filter((c) => c.id !== 'custom' || getToolsInCategory('custom', disabledSet).length > 0).map(
            (cat) => {
              const Icon = cat.icon;
              const count = getToolsInCategory(cat.id, disabledSet).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenCategory(cat.id)}
                  className="group flex flex-col rounded-xl border border-border bg-surface p-4 text-left transition-all hover:border-border-strong hover:shadow-xs cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={cn(
                        'flex size-8 items-center justify-center rounded-lg',
                        cat.accentClass
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <span className="font-mono text-xs text-muted">{count}</span>
                  </div>
                  <div className="mt-3 text-sm font-semibold text-fg group-hover:text-accent">
                    {cat.name}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {cat.description}
                  </p>
                </button>
              );
            }
          )}
        </div>
      </section>

      {/* All Available Tools */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Installed Tools ({visibleTools.length})
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={favorites.includes(tool.id)}
              onOpen={() => onOpenTool(tool.id)}
              onToggleFavorite={() => onToggleFavorite(tool.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export function ToolCard({
  tool,
  isFavorite,
  onOpen,
  onToggleFavorite,
}: {
  tool: ToolDefinition;
  isFavorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
}) {
  const Icon = tool.icon;
  const cat = CATEGORY_MAP[tool.category];
  return (
    <div className="group relative flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 transition-all hover:border-border-strong hover:shadow-xs">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-start gap-3 text-left cursor-pointer"
      >
        <div
          className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg', cat.accentClass)}
        >
          <Icon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-fg group-hover:text-accent">
              {tool.name}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted">{tool.description}</p>
          {tool.presets && tool.presets.length > 0 && (
            <div className="mt-1.5 text-[11px] text-muted/80">
              {tool.presets.length} presets available
            </div>
          )}
        </div>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        title={isFavorite ? 'Remove favorite' : 'Add to favorites'}
        className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-amber-500 cursor-pointer"
      >
        <Star className={cn('size-3.5', isFavorite && 'fill-amber-400 text-amber-500')} />
      </button>
    </div>
  );
}
