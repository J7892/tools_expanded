import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { freqToNoteName } from '@/lib/audio';
import { Button, Card } from '@/components/ui/primitives';

type ToneMode = 'osc' | 'noise' | 'binaural' | 'metronome';

export default function ToneGeneratorTool({ initialPreset }: ToolProps) {
  const [mode, setMode] = useState<ToneMode>((initialPreset?.mode as ToneMode) ?? 'osc');
  const [playing, setPlaying] = useState(false);
  const [freq, setFreq] = useState(440);
  const [wave, setWave] = useState<OscillatorType>('sine');
  const [volume, setVolume] = useState(0.25);
  const [noiseColor, setNoiseColor] = useState<'white' | 'pink' | 'brown'>('pink');
  const [beatHz, setBeatHz] = useState(10);
  const [bpm, setBpm] = useState(120);
  const tapsRef = useRef<number[]>([]);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopAudio = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    setPlaying(false);
  };

  useEffect(() => () => stopAudio(), []);

  const startAudio = () => {
    stopAudio();
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    ctxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);

    if (mode === 'osc') {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
    } else if (mode === 'binaural') {
      const merger = ctx.createChannelMerger(2);
      const left = ctx.createOscillator();
      const right = ctx.createOscillator();
      left.frequency.value = freq;
      right.frequency.value = freq + beatHz;
      left.connect(merger, 0, 0);
      right.connect(merger, 0, 1);
      merger.connect(gain);
      left.start();
      right.start();
    } else if (mode === 'noise') {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (noiseColor === 'white') data[i] = w * 0.5;
        else if (noiseColor === 'pink') {
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.95 * b2 + w * 0.048;
          data[i] = (b0 + b1 + b2 + w * 0.05) * 1.4;
        } else {
          lastOut = (lastOut + 0.02 * w) / 1.02;
          data[i] = lastOut * 3.5;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start();
    } else if (mode === 'metronome') {
      let step = 0;
      const click = () => {
        if (!ctxRef.current) return;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.frequency.value = step % 4 === 0 ? 1100 : 780;
        env.gain.setValueAtTime(volume, ctx.currentTime);
        env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.connect(env).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.07);
        step++;
      };
      click();
      timerRef.current = window.setInterval(click, Math.round(60000 / Math.max(30, bpm)));
    }

    setPlaying(true);
  };

  const handleTapBpm = () => {
    const now = performance.now();
    tapsRef.current = [...tapsRef.current.slice(-5), now];
    if (tapsRef.current.length >= 2) {
      const diffs = [];
      for (let i = 1; i < tapsRef.current.length; i++) {
        diffs.push(tapsRef.current[i] - tapsRef.current[i - 1]);
      }
      const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      if (avgMs > 150 && avgMs < 2500) setBpm(Math.round(60000 / avgMs));
    }
  };

  return (
    <Card className="p-5 space-y-5 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'osc', label: 'Pure Tone' },
          { id: 'noise', label: 'Color Noise' },
          { id: 'binaural', label: 'Binaural Beats' },
          { id: 'metronome', label: 'Metronome & BPM' },
        ].map((m) => (
          <Button
            key={m.id}
            size="sm"
            variant={mode === m.id ? 'primary' : 'secondary'}
            onClick={() => {
              stopAudio();
              setMode(m.id as ToneMode);
            }}
          >
            {m.label}
          </Button>
        ))}
      </div>

      {mode === 'osc' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['sine', 'square', 'sawtooth', 'triangle'] as OscillatorType[]).map((w) => (
              <Button key={w} size="sm" variant={wave === w ? 'primary' : 'secondary'} onClick={() => setWave(w)} className="capitalize">
                {w}
              </Button>
            ))}
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Frequency</span>
              <span className="font-mono text-fg">
                {freq} Hz ({freqToNoteName(freq)})
              </span>
            </div>
            <input type="range" min={50} max={2000} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full accent-accent" />
          </label>
        </div>
      )}

      {mode === 'noise' && (
        <div className="flex gap-2">
          {(['white', 'pink', 'brown'] as const).map((n) => (
            <Button key={n} size="sm" variant={noiseColor === n ? 'primary' : 'secondary'} onClick={() => setNoiseColor(n)} className="capitalize">
              {n} Noise
            </Button>
          ))}
        </div>
      )}

      {mode === 'binaural' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Carrier (Left)</span><span className="font-mono">{freq} Hz</span></div>
            <input type="range" min={100} max={600} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full accent-accent" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Beat Difference</span><span className="font-mono">{beatHz} Hz</span></div>
            <input type="range" min={1} max={40} value={beatHz} onChange={(e) => setBeatHz(Number(e.target.value))} className="w-full accent-accent" />
          </label>
        </div>
      )}

      {mode === 'metronome' && (
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex-1 min-w-52 space-y-1">
            <div className="flex justify-between"><span className="text-muted">Tempo</span><span className="font-mono text-sm font-semibold">{bpm} BPM</span></div>
            <input type="range" min={40} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-full accent-accent" />
          </label>
          <Button size="sm" onClick={handleTapBpm}>
            Tap Tempo
          </Button>
        </div>
      )}

      <label className="block max-w-xs space-y-1">
        <div className="flex justify-between"><span className="text-muted">Volume</span><span className="font-mono">{Math.round(volume * 100)}%</span></div>
        <input type="range" min={0.02} max={0.8} step={0.02} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-full accent-accent" />
      </label>

      <div>
        {playing ? (
          <Button variant="danger" onClick={stopAudio}>
            <Square className="size-4" />
            Stop Sound
          </Button>
        ) : (
          <Button variant="primary" onClick={startAudio}>
            <Play className="size-4" />
            Start Audio
          </Button>
        )}
      </div>
    </Card>
  );
}
