import { useEffect, useRef, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { Button, Card } from '@/components/ui/primitives';

function playChime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.42);
    });
  } catch {
    // ignore audio block
  }
}

function fmtMs(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const remS = s % 60;
  const tenths = Math.floor((Math.max(0, ms) % 1000) / 100);
  return `${String(m).padStart(2, '0')}:${String(remS).padStart(2, '0')}.${tenths}`;
}

export default function TimerTool({ initialPreset }: ToolProps) {
  const [mode, setMode] = useState<'countdown' | 'stopwatch' | 'pomodoro'>(
    (initialPreset?.mode as 'countdown' | 'stopwatch' | 'pomodoro') ?? 'countdown'
  );
  const [running, setRunning] = useState(false);
  const [presetMin, setPresetMin] = useState(5);
  const [ms, setMs] = useState(5 * 60 * 1000);
  const [laps, setLaps] = useState<number[]>([]);
  const lastRef = useRef<number>(0);

  const switchMode = (next: 'countdown' | 'stopwatch' | 'pomodoro') => {
    setRunning(false);
    setMode(next);
    setLaps([]);
    if (next === 'stopwatch') setMs(0);
    else if (next === 'pomodoro') setMs(25 * 60 * 1000);
    else setMs(presetMin * 60 * 1000);
  };

  useEffect(() => {
    if (!running) return;
    lastRef.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = now - lastRef.current;
      lastRef.current = now;
      setMs((cur) => {
        if (mode === 'stopwatch') return cur + dt;
        const next = cur - dt;
        if (next <= 0) {
          setRunning(false);
          playChime();
          return 0;
        }
        return next;
      });
    }, 80);
    return () => clearInterval(id);
  }, [running, mode]);

  return (
    <Card className="p-6 space-y-6 text-center">
      <div className="flex flex-wrap justify-center gap-2">
        {[
          { id: 'countdown', label: 'Countdown' },
          { id: 'stopwatch', label: 'Stopwatch' },
          { id: 'pomodoro', label: 'Pomodoro (25/5)' },
        ].map((m) => (
          <Button
            key={m.id}
            size="sm"
            variant={mode === m.id ? 'primary' : 'secondary'}
            onClick={() => switchMode(m.id as typeof mode)}
          >
            {m.label}
          </Button>
        ))}
      </div>

      {mode === 'countdown' && !running && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          {[1, 5, 10, 15, 30].map((min) => (
            <Button
              key={min}
              size="sm"
              variant={presetMin === min ? 'primary' : 'secondary'}
              onClick={() => {
                setPresetMin(min);
                setMs(min * 60 * 1000);
              }}
            >
              {min}m
            </Button>
          ))}
        </div>
      )}

      {mode === 'pomodoro' && !running && (
        <div className="flex justify-center gap-2 text-xs">
          <Button size="sm" onClick={() => setMs(25 * 60 * 1000)}>
            Focus (25m)
          </Button>
          <Button size="sm" onClick={() => setMs(5 * 60 * 1000)}>
            Short Break (5m)
          </Button>
          <Button size="sm" onClick={() => setMs(15 * 60 * 1000)}>
            Long Break (15m)
          </Button>
        </div>
      )}

      <div className="font-mono text-6xl font-bold tracking-tight text-fg">{fmtMs(ms)}</div>

      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="primary" onClick={() => setRunning((r) => !r)}>
          {running ? <Pause className="size-4" /> : <Play className="size-4" />}
          {running ? 'Pause' : 'Start'}
        </Button>
        {mode === 'stopwatch' && running && (
          <Button onClick={() => setLaps((l) => [ms, ...l])}>
            <Flag className="size-4" />
            Lap
          </Button>
        )}
        <Button onClick={() => switchMode(mode)}>
          <RotateCcw className="size-4" />
          Reset
        </Button>
      </div>

      {laps.length > 0 && (
        <div className="mx-auto max-w-xs divide-y divide-border rounded-lg border border-border text-left font-mono text-xs">
          {laps.map((lapMs, idx) => (
            <div key={idx} className="flex justify-between px-3 py-1.5">
              <span className="text-muted">Lap #{laps.length - idx}</span>
              <span className="text-fg">{fmtMs(lapMs)}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
