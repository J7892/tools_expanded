import { useEffect, useRef, useState } from 'react';
import { Archive, Camera } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadBlob, downloadZip, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function VideoFramesTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [url, setUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ w: number; h: number; duration: number } | null>(null);
  const [count, setCount] = useState(8);
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      setMeta(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const grabCurrentFrame = () => {
    const vid = videoRef.current;
    if (!vid || !file) return;
    const c = document.createElement('canvas');
    c.width = vid.videoWidth;
    c.height = vid.videoHeight;
    c.getContext('2d')!.drawImage(vid, 0, 0);
    c.toBlob(
      (b) => b && downloadBlob(b, replaceExt(file.name, `frame-${vid.currentTime.toFixed(2)}s.png`)),
      'image/png'
    );
  };

  const extractIntervalZip = async () => {
    const vid = videoRef.current;
    if (!vid || !file || !meta) return;
    setBusy(true);
    try {
      const entries: Array<{ name: string; data: Blob }> = [];
      const c = document.createElement('canvas');
      c.width = meta.w;
      c.height = meta.h;
      const ctx = c.getContext('2d')!;
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0 : (meta.duration * i) / (count - 1);
        vid.currentTime = Math.min(meta.duration - 0.05, Math.max(0, t));
        await new Promise<void>((res) => {
          vid.onseeked = () => res();
        });
        ctx.drawImage(vid, 0, 0);
        const blob = await new Promise<Blob>((res, rej) =>
          c.toBlob((b) => (b ? res(b) : rej(new Error('Frame error'))), 'image/png')
        );
        entries.push({ name: `frame-${String(i + 1).padStart(2, '0')}.png`, data: blob });
      }
      await downloadZip(entries, replaceExt(file.name, 'frames.zip'));
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="video/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop a video to inspect metadata and extract PNG frames"
      />
    );
  }

  return (
    <div className="space-y-4">
      {meta && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Resolution" value={`${meta.w} × ${meta.h}`} />
          <StatCard label="Duration" value={`${meta.duration.toFixed(2)} s`} />
          <StatCard label="File Size" value={formatBytes(file.size)} />
          <StatCard label="Aspect Ratio" value={(meta.w / Math.max(1, meta.h)).toFixed(2)} />
        </div>
      )}

      <Card className="p-4 space-y-4 text-xs">
        {url && (
          <video
            ref={videoRef}
            src={url}
            controls
            onLoadedMetadata={(e) =>
              setMeta({
                w: e.currentTarget.videoWidth,
                h: e.currentTarget.videoHeight,
                duration: e.currentTarget.duration,
              })
            }
            className="mx-auto max-h-80 w-full rounded-lg bg-black"
          />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="sm" onClick={grabCurrentFrame}>
            <Camera className="size-3.5" />
            Save Current Frame (PNG)
          </Button>
          <div className="flex items-center gap-2 ml-2">
            <span className="text-muted">Evenly spaced frames:</span>
            <input
              type="number"
              min={2}
              max={60}
              value={count}
              onChange={(e) => setCount(Math.max(2, Math.min(60, Number(e.target.value) || 8)))}
              className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
            <Button size="sm" disabled={busy || !meta} onClick={() => void extractIntervalZip()}>
              <Archive className="size-3.5" />
              {busy ? 'Extracting…' : 'Download Frames ZIP'}
            </Button>
          </div>
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setFile(null)}>
            New Video
          </Button>
        </div>
      </Card>
    </div>
  );
}
