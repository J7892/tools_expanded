import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { encodeAnimatedGif, type GifFrameInput } from '@/lib/ico-gif';
import { bytesToBlob, downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function VideoToGifTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState(0);
  const [clipSec, setClipSec] = useState(3);
  const [fps, setFps] = useState(8);
  const [width, setWidth] = useState(360);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [gifBlob, setGifBlob] = useState<Blob | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!file) {
      setVideoUrl(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setVideoUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  useEffect(() => {
    return () => {
      if (gifUrl) URL.revokeObjectURL(gifUrl);
    };
  }, [gifUrl]);

  const convert = async () => {
    const vid = videoRef.current;
    if (!vid || !file) return;
    setBusy(true);
    try {
      const outW = width;
      const outH = Math.max(16, Math.round((vid.videoHeight / Math.max(1, vid.videoWidth)) * outW));
      const c = document.createElement('canvas');
      c.width = outW;
      c.height = outH;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;

      const endT = Math.min(duration, startSec + clipSec);
      const totalFrames = Math.min(120, Math.max(2, Math.round((endT - startSec) * fps)));
      const delayCs = Math.max(2, Math.round(100 / fps));
      const frames: GifFrameInput[] = [];

      for (let i = 0; i < totalFrames; i++) {
        setProgress(`Sampling frame ${i + 1} / ${totalFrames}…`);
        vid.currentTime = startSec + i / fps;
        await new Promise<void>((res) => {
          vid.onseeked = () => res();
        });
        ctx.drawImage(vid, 0, 0, outW, outH);
        frames.push({ rgba: new Uint8ClampedArray(ctx.getImageData(0, 0, outW, outH).data), delayCs });
      }

      setProgress('Encoding GIF89a…');
      const gifBytes = encodeAnimatedGif(outW, outH, frames, 0);
      const blob = bytesToBlob(gifBytes, 'image/gif');
      setGifBlob(blob);
      setGifUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="video/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a video clip to convert into an animated GIF"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        {videoUrl && (
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            onLoadedMetadata={(e) => {
              const d = Number(e.currentTarget.duration.toFixed(2));
              setDuration(d);
              setClipSec(Math.min(3, d));
            }}
            className="mx-auto max-h-72 w-full rounded-lg bg-black"
          />
        )}

        <div className="grid gap-3 sm:grid-cols-4">
          <label className="space-y-1">
            <span className="text-muted">Start (s)</span>
            <input type="number" step={0.1} min={0} max={duration} value={startSec} onChange={(e) => setStartSec(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">Clip Length (s, max 10)</span>
            <input type="number" step={0.5} min={0.5} max={10} value={clipSec} onChange={(e) => setClipSec(Math.max(0.5, Math.min(10, Number(e.target.value) || 3)))} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">FPS</span>
            <input type="number" min={2} max={15} value={fps} onChange={(e) => setFps(Math.max(2, Math.min(15, Number(e.target.value) || 8)))} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">Width (px)</span>
            <input type="number" min={160} max={640} step={40} value={width} onChange={(e) => setWidth(Math.max(160, Math.min(640, Number(e.target.value) || 360)))} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={busy || duration === 0} onClick={() => void convert()}>
            {busy ? progress : 'Create Animated GIF'}
          </Button>
          {gifBlob && (
            <Button onClick={() => downloadBlob(gifBlob, replaceExt(file.name, 'gif'))}>
              <Download className="size-4" />
              Download GIF ({formatBytes(gifBlob.size)})
            </Button>
          )}
          <Button variant="ghost" onClick={() => setFile(null)}>
            New Video
          </Button>
        </div>
      </Card>

      {gifUrl && (
        <Card className="flex justify-center bg-surface-2/40 p-4">
          <img src={gifUrl} alt="Generated GIF" className="max-h-80 rounded border border-border" />
        </Card>
      )}
    </div>
  );
}
