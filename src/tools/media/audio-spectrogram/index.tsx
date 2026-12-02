import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { decodeAudioFile, fftMagnitudes, freqToNoteName } from '@/lib/audio';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function AudioSpectrogramTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [dominantHz, setDominantHz] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    void decodeAudioFile(file).then((buf) => {
      setDuration(buf.duration);
      const data = buf.getChannelData(0);
      const fftSize = 1024;
      const half = fftSize / 2;
      const cols = Math.min(480, Math.max(40, Math.floor(data.length / (fftSize / 2))));
      const hop = Math.max(1, Math.floor((data.length - fftSize) / Math.max(1, cols)));

      const c = canvasRef.current;
      if (!c) return;
      c.width = cols;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      const img = ctx.createImageData(c.width, c.height);

      const binSums = new Float64Array(half);
      const frame = new Float32Array(fftSize);

      for (let x = 0; x < cols; x++) {
        const start = x * hop;
        for (let i = 0; i < fftSize; i++) frame[i] = data[start + i] ?? 0;
        const mags = fftMagnitudes(frame);

        for (let b = 0; b < half; b++) binSums[b] += mags[b];

        for (let y = 0; y < c.height; y++) {
          // Map y from bottom (0 Hz) to top (Nyquist/2 for clarity)
          const bin = Math.min(half - 1, Math.floor(((c.height - 1 - y) / c.height) * (half * 0.5)));
          const db = 20 * Math.log10(mags[bin] + 1e-6);
          const norm = Math.max(0, Math.min(1, (db + 90) / 70));
          const idx = (y * c.width + x) * 4;
          // Magma-inspired heatmap ramp
          img.data[idx] = Math.round(Math.min(255, norm * 2 * 255));
          img.data[idx + 1] = Math.round(Math.pow(norm, 2.2) * 235);
          img.data[idx + 2] = Math.round(Math.sin(norm * Math.PI) * 190 + norm * 60);
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      let peakBin = 1;
      let peakVal = 0;
      for (let b = 2; b < half; b++) {
        if (binSums[b] > peakVal) {
          peakVal = binSums[b];
          peakBin = b;
        }
      }
      setDominantHz((peakBin * buf.sampleRate) / fftSize);
    });
  }, [file]);

  if (!file) {
    return (
      <FileDropzone
        accept="audio/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an audio file to render its FFT spectrogram"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Dominant Frequency" value={dominantHz ? `${dominantHz.toFixed(1)} Hz` : '…'} />
        <StatCard label="Nearest Musical Note" value={freqToNoteName(dominantHz)} />
        <StatCard label="Duration" value={`${duration.toFixed(2)} s`} sub={file.name} />
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              canvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, replaceExt(file.name, 'spectrogram.png')),
                'image/png'
              )
            }
          >
            <Download className="size-3.5" />
            Export PNG
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New Audio
          </Button>
        </div>
        <canvas ref={canvasRef} className="h-72 w-full rounded-lg border border-border bg-slate-950" />
      </Card>
    </div>
  );
}
