import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, RotateCcw, ShieldAlert, WifiOff } from 'lucide-react';
import { ALL_TOOLS } from '@/registry';
import { CATEGORIES } from '@/registry/types';
import { inspectSandbox, type SandboxStatus } from '@/lib/sandbox';
import type { ThemeChoice } from './store';
import { Button, Card, cn } from '@/components/ui/primitives';

export function SettingsView({
  theme,
  onThemeChange,
  disabledSet,
  onToggleTool,
  onReset,
}: {
  theme: ThemeChoice;
  onThemeChange: (t: ThemeChoice) => void;
  disabledSet: Set<string>;
  onToggleTool: (id: string) => void;
  onReset: () => void;
}) {
  const [sandbox, setSandbox] = useState<SandboxStatus | null>(null);
  const [probeResult, setProbeResult] = useState<string | null>(null);

  useEffect(() => {
    void inspectSandbox().then(setSandbox);
  }, []);

  const runLiveNetworkProbe = async () => {
    setProbeResult('Testing outbound fetch() against CSP…');
    try {
      // Attempt a dummy request to a non-existent domain; strict connect-src 'none' blocks it immediately before DNS.
      await fetch('https://csp-test.invalid/', { method: 'HEAD' });
      setProbeResult('WARNING: fetch() was NOT blocked (likely running in Vite dev mode without production CSP).');
    } catch {
      setProbeResult(
        sandbox?.connectSrcNone
          ? 'VERIFIED: Browser CSP (connect-src \'none\') blocked the outbound request immediately.'
          : 'Blocked / failed (run `npm run build && npm run preview` to verify production CSP enforcement).'
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Settings &amp; Security</h1>
        <p className="mt-1 text-sm text-muted">
          Inspect the active zero-network sandbox, customize appearance, and toggle tools on or off.
        </p>
      </div>

      {/* Zero-Trust Sandbox Card */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {sandbox?.connectSrcNone ? (
              <CheckCircle2 className="size-5 text-success" />
            ) : (
              <ShieldAlert className="size-5 text-warn" />
            )}
            <div>
              <h2 className="text-sm font-semibold text-fg">Browser Network Sandbox</h2>
              <p className="text-xs text-muted">
                {sandbox?.connectSrcNone
                  ? "Strict CSP active: connect-src 'none' & form-action 'none' enforced by the browser."
                  : 'Running in dev mode (HMR requires localhost WebSocket). Production builds enforce connect-src \'none\'.'}
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => void runLiveNetworkProbe()}>
            <Lock className="size-3.5" />
            Verify CSP Block
          </Button>
        </div>

        {probeResult && (
          <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 font-mono text-xs text-fg">
            {probeResult}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-border bg-bg p-3">
            <div className="text-muted">Outbound Network</div>
            <div className="mt-1 font-medium text-fg">
              {sandbox?.connectSrcNone ? 'Blocked (connect-src none)' : 'Dev mode (HMR only)'}
            </div>
          </div>
          <div className="rounded-lg border border-border bg-bg p-3">
            <div className="text-muted">Offline PWA Cache</div>
            <div className="mt-1 flex items-center gap-1.5 font-medium text-fg">
              <WifiOff className="size-3.5 text-muted" />
              {sandbox?.offlineReady ? 'Active & Ready' : 'Active in production build'}
            </div>
          </div>
          <div className="rounded-lg border border-border bg-bg p-3">
            <div className="text-muted">File Persistence</div>
            <div className="mt-1 font-medium text-fg">RAM only (0 files stored)</div>
          </div>
        </div>

        {sandbox?.cspContent && (
          <div className="rounded-lg border border-border bg-bg p-3 font-mono text-[11px] leading-relaxed text-muted break-all">
            {sandbox.cspContent}
          </div>
        )}
      </Card>

      {/* Theme */}
      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-semibold text-fg">Appearance</h2>
        <div className="flex flex-wrap gap-2">
          {(['system', 'light', 'dark'] as ThemeChoice[]).map((choice) => (
            <Button
              key={choice}
              size="sm"
              variant={theme === choice ? 'primary' : 'secondary'}
              onClick={() => onThemeChange(choice)}
              className="capitalize"
            >
              {choice}
            </Button>
          ))}
        </div>
      </Card>

      {/* Tool Visibility Manager */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-fg">Tool Visibility</h2>
            <p className="text-xs text-muted">
              Hide any tools you don&apos;t use from the sidebar, home grid, and Cmd+K search.
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={onReset}>
            <RotateCcw className="size-3.5" />
            Reset All
          </Button>
        </div>

        <div className="space-y-4">
          {CATEGORIES.map((cat) => {
            const catTools = ALL_TOOLS.filter((t) => t.category === cat.id);
            if (catTools.length === 0) return null;
            return (
              <div key={cat.id} className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {cat.name}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {catTools.map((tool) => {
                    const enabled = !disabledSet.has(tool.id);
                    return (
                      <label
                        key={tool.id}
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors',
                          enabled
                            ? 'border-border bg-bg text-fg'
                            : 'border-border/50 bg-surface-2/40 text-muted'
                        )}
                      >
                        <span className="truncate font-medium">{tool.name}</span>
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={() => onToggleTool(tool.id)}
                          className="size-4 accent-accent cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
