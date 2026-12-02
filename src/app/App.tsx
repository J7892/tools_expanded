import { Component, Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Home,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { ALL_TOOLS, getTool, getToolsInCategory } from '@/registry';
import { CATEGORIES, CATEGORY_MAP, type CategoryId, type ToolDefinition } from '@/registry/types';
import { takeFileHandoff } from '@/lib/handoff';
import { inspectSandbox, type SandboxStatus } from '@/lib/sandbox';
import { useAppPreferences } from './store';
import { CommandPalette } from './CommandPalette';
import { HomeView, ToolCard } from './HomeView';
import { SettingsView } from './SettingsView';
import { Button, cn } from '@/components/ui/primitives';

type Route =
  | { view: 'home' }
  | { view: 'category'; category: CategoryId }
  | { view: 'tool'; toolId: string; presetId?: string }
  | { view: 'settings' };

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart ?? '');
  const segs = pathPart.split('/').filter(Boolean);
  if (segs[0] === 'category' && segs[1] && segs[1] in CATEGORY_MAP) {
    return { view: 'category', category: segs[1] as CategoryId };
  }
  if (segs[0] === 'tool' && segs[1]) {
    return { view: 'tool', toolId: segs[1], presetId: params.get('preset') ?? undefined };
  }
  if (segs[0] === 'settings') {
    return { view: 'settings' };
  }
  return { view: 'home' };
}

function navigateHash(path: string): void {
  window.location.hash = path;
}

class ToolErrorBoundary extends Component<
  { children: ReactNode; resetKey: string },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-xl p-8 text-center">
          <p className="text-sm font-semibold text-danger">Tool encountered an error</p>
          <p className="mt-1 font-mono text-xs text-muted">{this.state.error.message}</p>
          <Button className="mt-4" size="sm" onClick={() => this.setState({ error: null })}>
            Retry
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}

const lazyComponentCache = new Map<string, ReturnType<typeof lazy>>();

function getLazyToolComponent(tool: ToolDefinition) {
  let comp = lazyComponentCache.get(tool.id);
  if (!comp) {
    comp = lazy(tool.load);
    lazyComponentCache.set(tool.id, comp);
  }
  return comp;
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sandbox, setSandbox] = useState<SandboxStatus | null>(null);
  const prefs = useAppPreferences();

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    void inspectSandbox().then(setSandbox);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut & prevent stray file drops opening in tab
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    const preventFileNav = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('dragover', preventFileNav);
    window.addEventListener('drop', preventFileNav);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('dragover', preventFileNav);
      window.removeEventListener('drop', preventFileNav);
    };
  }, []);

  const openTool = (toolId: string, presetId?: string) => {
    setMobileNavOpen(false);
    navigateHash(presetId ? `/tool/${toolId}?preset=${encodeURIComponent(presetId)}` : `/tool/${toolId}`);
  };

  const openCategory = (cat: CategoryId) => {
    setMobileNavOpen(false);
    navigateHash(`/category/${cat}`);
  };

  const activeTool = route.view === 'tool' ? getTool(route.toolId) : undefined;
  const activePreset = activeTool?.presets?.find((p) => p.id === (route.view === 'tool' ? route.presetId : undefined));

  // Take any handoff files once when entering a tool route
  const initialFiles = useMemo(() => {
    if (route.view !== 'tool') return undefined;
    return takeFileHandoff(route.toolId) ?? undefined;
  }, [route]);

  const LazyTool = activeTool ? getLazyToolComponent(activeTool) : null;

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-border px-3.5">
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            navigateHash('/');
          }}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <img src="./icon.svg" alt="" className="size-6 rounded-md" />
          {!sidebarCollapsed && (
            <span className="text-sm font-semibold tracking-tight text-fg">LocalKit</span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          className="hidden rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg md:flex cursor-pointer"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-md p-1.5 text-muted hover:bg-surface-2 md:hidden cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>

      {!sidebarCollapsed && (
        <div className="p-3 pb-1">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-bg px-2.5 text-xs text-muted transition-colors hover:border-border-strong hover:text-fg cursor-pointer"
          >
            <Search className="size-3.5" />
            <span className="flex-1 text-left">Search tools…</span>
            <kbd className="rounded border border-border bg-surface px-1 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>
        </div>
      )}

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-2">
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            navigateHash('/');
          }}
          className={cn(
            'flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors cursor-pointer',
            route.view === 'home'
              ? 'bg-accent/10 text-accent'
              : 'text-muted hover:bg-surface-2 hover:text-fg'
          )}
        >
          <Home className="size-4 shrink-0" />
          {!sidebarCollapsed && <span>Home</span>}
        </button>

        {!sidebarCollapsed && (
          <div className="px-2.5 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted/80">
            Categories
          </div>
        )}

        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const count = getToolsInCategory(cat.id, prefs.disabledSet).length;
          if (cat.id === 'custom' && count === 0) return null;
          const active =
            (route.view === 'category' && route.category === cat.id) ||
            (route.view === 'tool' && activeTool?.category === cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => openCategory(cat.id)}
              title={cat.name}
              className={cn(
                'flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-surface-2 text-fg'
                  : 'text-muted hover:bg-surface-2/60 hover:text-fg'
              )}
            >
              <Icon className="size-4 shrink-0" />
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 truncate text-left">{cat.name}</span>
                  <span className="font-mono text-[11px] text-muted">{count}</span>
                </>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border p-2.5">
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            navigateHash('/settings');
          }}
          className={cn(
            'flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors cursor-pointer',
            route.view === 'settings'
              ? 'bg-surface-2 text-fg'
              : 'text-muted hover:bg-surface-2/60 hover:text-fg'
          )}
        >
          <Settings className="size-4 shrink-0" />
          {!sidebarCollapsed && <span>Settings &amp; Security</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-bg text-fg">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border bg-surface transition-[width] duration-150 md:block',
          sidebarCollapsed ? 'w-14' : 'w-60'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="h-full w-64 border-r border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-2 md:hidden cursor-pointer"
          >
            <Menu className="size-5" />
          </button>

          <div className="min-w-0 flex-1">
            {route.view === 'tool' && activeTool ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openCategory(activeTool.category)}
                  className="text-xs font-medium text-muted hover:text-fg cursor-pointer"
                >
                  {CATEGORY_MAP[activeTool.category].name}
                </button>
                <span className="text-xs text-muted">/</span>
                <span className="truncate text-sm font-semibold text-fg">
                  {activePreset ? `${activeTool.name} · ${activePreset.name}` : activeTool.name}
                </span>
              </div>
            ) : route.view === 'category' ? (
              <span className="text-sm font-semibold text-fg">
                {CATEGORY_MAP[route.category].name}
              </span>
            ) : route.view === 'settings' ? (
              <span className="text-sm font-semibold text-fg">Settings &amp; Security</span>
            ) : (
              <span className="text-sm font-medium text-muted">
                Dashboard · {ALL_TOOLS.filter((t) => !prefs.disabledSet.has(t.id)).length} tools
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {route.view === 'tool' && activeTool && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => prefs.toggleFavorite(activeTool.id)}
                title="Toggle favorite"
              >
                <Star
                  className={cn(
                    'size-4',
                    prefs.favorites.includes(activeTool.id) && 'fill-amber-400 text-amber-500'
                  )}
                />
              </Button>
            )}

            <button
              type="button"
              onClick={() => navigateHash('/settings')}
              title={
                sandbox?.connectSrcNone
                  ? "Strict CSP active: connect-src 'none' blocks all outbound network requests"
                  : 'Local-only processing (production build enforces CSP connect-src none)'
              }
              className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success sm:inline-flex cursor-pointer"
            >
              <ShieldCheck className="size-3.5" />
              {sandbox?.connectSrcNone ? 'Zero-Net CSP' : 'Local Only'}
            </button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                prefs.setTheme(
                  document.documentElement.classList.contains('dark') ? 'light' : 'dark'
                )
              }
              title="Toggle theme"
            >
              <Sun className="hidden size-4 dark:block" />
              <Moon className="block size-4 dark:hidden" />
            </Button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          {route.view === 'home' && (
            <HomeView
              favorites={prefs.favorites}
              disabledSet={prefs.disabledSet}
              onOpenTool={openTool}
              onOpenCategory={openCategory}
              onToggleFavorite={prefs.toggleFavorite}
            />
          )}

          {route.view === 'settings' && (
            <SettingsView
              theme={prefs.theme}
              onThemeChange={prefs.setTheme}
              disabledSet={prefs.disabledSet}
              onToggleTool={prefs.toggleToolEnabled}
              onReset={prefs.resetPreferences}
            />
          )}

          {route.view === 'category' && (
            <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-fg">
                  {CATEGORY_MAP[route.category].name}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {CATEGORY_MAP[route.category].description}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {getToolsInCategory(route.category, prefs.disabledSet).map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    isFavorite={prefs.favorites.includes(tool.id)}
                    onOpen={() => openTool(tool.id)}
                    onToggleFavorite={() => prefs.toggleFavorite(tool.id)}
                  />
                ))}
              </div>
              {getToolsInCategory(route.category, prefs.disabledSet).length === 0 && (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
                  Tools for this category are scheduled in upcoming phases (or hidden in Settings).
                </div>
              )}
            </div>
          )}

          {route.view === 'tool' && activeTool && LazyTool && (
            <div className="mx-auto max-w-6xl space-y-5 px-6 py-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-fg">
                    {activeTool.name}
                  </h1>
                  <p className="mt-0.5 text-sm text-muted">{activeTool.description}</p>
                </div>
                {activeTool.presets && activeTool.presets.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {activeTool.presets.slice(0, 8).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => openTool(activeTool.id, p.id)}
                        className={cn(
                          'rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
                          route.presetId === p.id
                            ? 'border-accent bg-accent/10 text-accent'
                            : 'border-border bg-surface text-muted hover:border-border-strong hover:text-fg'
                        )}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <ToolErrorBoundary resetKey={`${activeTool.id}:${route.presetId ?? ''}`}>
                <Suspense
                  fallback={
                    <div className="rounded-xl border border-border bg-surface p-12 text-center text-sm text-muted">
                      Loading tool locally…
                    </div>
                  }
                >
                  <LazyTool
                    key={`${activeTool.id}:${route.presetId ?? ''}`}
                    initialFiles={initialFiles}
                    initialPreset={activePreset?.values}
                    presetId={activePreset?.id}
                  />
                </Suspense>
              </ToolErrorBoundary>
            </div>
          )}

          {route.view === 'tool' && !activeTool && (
            <div className="mx-auto max-w-xl px-6 py-16 text-center">
              <p className="text-sm font-medium text-fg">Tool not found</p>
              <Button className="mt-4" size="sm" onClick={() => navigateHash('/')}>
                Back to Home
              </Button>
            </div>
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        disabledSet={prefs.disabledSet}
        onSelect={openTool}
      />
    </div>
  );
}
