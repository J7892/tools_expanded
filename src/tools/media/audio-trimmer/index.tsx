import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  decodeAudioFile,
  encodeWavPcm,
  extractChannels,
  trimAndFadeChannels,
} from '@/lib/audio';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function AudioTrimmerTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [gainPct, setGainPct] = useState<number>((initialPreset?.gainPct as number) ?? 100);
  const [fadeIn, setFadeIn] = useState<number>((initialPreset?.fadeIn as number) ?? 0);
  const [fadeOut, setFadeOut] = useState<number>((initialPreset?.fadeOut as number) ?? 0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) {
      setBuf(null);
      return;
    }
    setError(null);
    const u = URL.createObjectURL(file);
    setPreviewUrl(u);
    void decodeAudioFile(file)
      .then((decoded) => {
        setBuf(decoded);
        setStartSec(0);
        setEndSec(Number(decoded.duration.toFixed(2)));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not decode audio track.'));
    return () => URL.revokeObjectURL(u);
  }, [file]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !buf) return;
    c.width = 900;
    c.height = 140;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);

    const data = buf.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / c.width));
    const mid = c.height / 2;
    ctx.fillStyle = '#38bdf8';
    for (let x = 0; x < c.width; x++) {
      let peak = 0;
      const start = x * step;
      for (let j = 0; j < step && start + j < data.length; j++) {
        const a = Math.abs(data[start + j]);
        if (a > peak) peak = a;
      }
      const h = Math.max(1, peak * mid * 0.9);
      ctx.fillRect(x, mid - h, 1, h * 2);
    }

    // Highlight selected region
    const sx = (startSec / Math.max(0.01, buf.duration)) * c.width;
    const ex = (endSec / Math.max(0.01, buf.duration)) * c.width;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, sx, c.height);
    ctx.fillRect(ex, 0, c.width - ex, c.height);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, 1, Math.max(1, ex - sx), c.height - 2);
  }, [buf, startSec, endSec]);

  const exportWav = () => {
    if (!buf || !file) return;
    const trimmed = trimAndFadeChannels(extractChannels(buf), buf.sampleRate, {
      startSec,
      endSec,
      gain: gainPct / 100,
      fadeInSec: fadeIn,
      fadeOutSec: fadeOut,
    });
    const wav = encodeWavPcm(trimmed, buf.sampleRate, 16);
    downloadBlob(bytesToBlob(wav, 'audio/wav'), replaceExt(file.name, 'trimmed.wav'));
  };

  if (!file) {
    return (
      <FileDropzone
        accept="audio/*,video/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an audio or video file to trim / extract audio"
        sublabel="MP3, WAV, M4A, OGG, FLAC, or MP4/WebM soundtrack → lossless WAV"
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger">
          {error}
        </div>
      )}

      <Card className="p-4 space-y-4 text-xs">
        <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
        {previewUrl && <audio src={previewUrl} controls className="w-full h-9" />}

        {buf && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="space-y-1">
              <span className="font-medium text-muted">Start (sec)</span>
              <input
                type="number"
                step={0.1}
                min={0}
                max={endSec}
                value={startSec}
                onChange={(e) => setStartSec(Math.max(0, Math.min(endSec, Number(e.target.value) || 0)))}
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">End (sec)</span>
              <input
                type="number"
                step={0.1}
                min={startSec}
                max={Number(buf.duration.toFixed(2))}
                value={endSec}
                onChange={(e) =>
                  setEndSec(Math.max(startSec, Math.min(buf.duration, Number(e.target.value) || 0)))
                }
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">Volume ({gainPct}%)</span>
              <input
                type="range"
                min={10}
                max={250}
                value={gainPct}
                onChange={(e) => setGainPct(Number(e.target.value))}
                className="mt-2.5 w-full accent-accent"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">Fade In (s)</span>
              <input
                type="number"
                step={0.2}
                min={0}
                max={30}
                value={fadeIn}
                onChange={(e) => setFadeIn(Math.max(0, Number(e.target.value) || 0))}
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-muted">Fade Out (s)</span>
              <input
                type="number"
                step={0.2}
                min={0}
                max={30}
                value={fadeOut}
                onChange={(e) => setFadeOut(Math.max(0, Number(e.target.value) || 0))}
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={!buf} onClick={exportWav}>
            <Download className="size-4" />
            Export Trimmed WAV ({Math.max(0, endSec - startSec).toFixed(2)}s)
          </Button>
          <Button variant="ghost" onClick={() => setFile(null)}>
            Open another file
          </Button>
        </div>
      </Card>
    </div>
  );
}
