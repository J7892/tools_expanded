import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { decodeAudioFile } from '@/lib/audio';
import { downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function AudioInspectorTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [peakDb, setPeakDb] = useState<string>('—');
  const [rmsDb, setRmsDb] = useState<string>('—');
  const [waveColor, setWaveColor] = useState('#38bdf8');
  const [bgColor, setBgColor] = useState('#0f172a');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) {
      setBuf(null);
      return;
    }
    void decodeAudioFile(file).then((decoded) => {
      setBuf(decoded);
      const data = decoded.getChannelData(0);
      let peak = 0;
      let sq = 0;
      for (let i = 0; i < data.length; i++) {
        const a = Math.abs(data[i]);
        if (a > peak) peak = a;
        sq += data[i] * data[i];
      }
      const rms = Math.sqrt(sq / Math.max(1, data.length));
      setPeakDb(peak > 0 ? `${(20 * Math.log10(peak)).toFixed(1)} dBFS` : '-∞ dBFS');
      setRmsDb(rms > 0 ? `${(20 * Math.log10(rms)).toFixed(1)} dBFS` : '-∞ dBFS');
    });
  }, [file]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !buf) return;
    c.width = 1200;
    c.height = 240;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);

    const data = buf.getChannelData(0);
    const bars = 240;
    const step = Math.max(1, Math.floor(data.length / bars));
    const barW = c.width / bars;
    const mid = c.height / 2;
    ctx.fillStyle = waveColor;
    for (let i = 0; i < bars; i++) {
      let peak = 0;
      const start = i * step;
      for (let j = 0; j < step && start + j < data.length; j++) {
        const a = Math.abs(data[start + j]);
        if (a > peak) peak = a;
      }
      const h = Math.max(2, peak * (c.height * 0.44));
      ctx.fillRect(i * barW + 1, mid - h, Math.max(1, barW - 2), h * 2);
    }
  }, [buf, waveColor, bgColor]);

  if (!file) {
    return (
      <FileDropzone
        accept="audio/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an audio file to inspect & export waveform PNG"
      />
    );
  }

  return (
    <div className="space-y-4">
      {buf && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Duration" value={`${buf.duration.toFixed(2)}s`} sub={formatBytes(file.size)} />
          <StatCard label="Sample Rate" value={`${buf.sampleRate.toLocaleString()} Hz`} sub={`${buf.numberOfChannels} ch`} />
          <StatCard label="Peak Level" value={peakDb} />
          <StatCard label="RMS Loudness" value={rmsDb} />
        </div>
      )}

      <Card className="p-4 space-y-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Wave:</span>
            <input type="color" value={waveColor} onChange={(e) => setWaveColor(e.target.value)} className="h-8 w-10 rounded border border-border bg-bg p-0.5" />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Background:</span>
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 w-10 rounded border border-border bg-bg p-0.5" />
          </label>
          <Button
            size="sm"
            variant="primary"
            className="ml-auto"
            onClick={() =>
              canvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, replaceExt(file.name, 'waveform.png')),
                'image/png'
              )
            }
          >
            <Download className="size-3.5" />
            Download Waveform PNG
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New Audio
          </Button>
        </div>

        <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
      </Card>
    </div>
  );
}
