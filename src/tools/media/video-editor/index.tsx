import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function VideoEditorTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [maxWidth, setMaxWidth] = useState<number>((initialPreset?.maxWidth as number) ?? 1280);
  const [bitrateKbps, setBitrateKbps] = useState<number>((initialPreset?.bitrateKbps as number) ?? 2500);
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(
    (initialPreset?.rotate as 0 | 90 | 180 | 270) ?? 0
  );
  const [speed, setSpeed] = useState(1);
  const [mute, setMute] = useState(Boolean(initialPreset?.mute));
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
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

  const processVideo = async () => {
    const vid = videoRef.current;
    if (!vid || !file) return;
    setBusy(true);
    setProgress('Recording processed clip locally…');

    try {
      const swap = rotateDeg === 90 || rotateDeg === 270;
      const srcW = vid.videoWidth || 640;
      const srcH = vid.videoHeight || 360;
      const scale = srcW > maxWidth ? maxWidth / srcW : 1;
      const w = Math.max(16, Math.round(srcW * scale));
      const h = Math.max(16, Math.round(srcH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = swap ? h : w;
      canvas.height = swap ? w : h;
      const ctx = canvas.getContext('2d')!;

      const canvasStream = canvas.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];
      if (!mute && 'captureStream' in vid) {
        const vStream = (vid as HTMLVideoElement & { captureStream: () => MediaStream }).captureStream();
        tracks.push(...vStream.getAudioTracks());
      }
      const combined = new MediaStream(tracks);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const recorder = new MediaRecorder(combined, {
        mimeType,
        videoBitsPerSecond: bitrateKbps * 1000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      });

      vid.muted = true;
      vid.playbackRate = speed;
      vid.currentTime = startSec;
      await new Promise<void>((res) => {
        vid.onseeked = () => res();
      });

      let rafId = 0;
      const drawFrame = () => {
        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        if (rotateDeg) ctx.rotate((rotateDeg * Math.PI) / 180);
        ctx.drawImage(vid, -w / 2, -h / 2, w, h);
        ctx.restore();

        const pct = Math.min(100, Math.round(((vid.currentTime - startSec) / Math.max(0.1, endSec - startSec)) * 100));
        setProgress(`Encoding locally: ${pct}%`);

        if (vid.currentTime >= endSec || vid.ended) {
          vid.pause();
          recorder.stop();
          return;
        }
        rafId = requestAnimationFrame(drawFrame);
      };

      recorder.start(250);
      await vid.play();
      rafId = requestAnimationFrame(drawFrame);

      const blob = await done;
      cancelAnimationFrame(rafId);
      downloadBlob(blob, replaceExt(file.name, 'edited.webm'));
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
        label="Drop a video to trim, rotate, mute, speed-adjust, or compress"
        sublabel="Re-encoded in real time via Canvas + MediaRecorder (zero uploads)"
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
              setStartSec(0);
              setEndSec(d);
            }}
            className="mx-auto max-h-80 w-full rounded-lg bg-black"
          />
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="space-y-1">
            <span className="text-muted">Start (s)</span>
            <input type="number" step={0.1} min={0} max={endSec} value={startSec} onChange={(e) => setStartSec(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">End (s / max {duration}s)</span>
            <input type="number" step={0.1} min={startSec} max={duration} value={endSec} onChange={(e) => setEndSec(Math.min(duration, Number(e.target.value) || duration))} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">Max Width (px)</span>
            <input type="number" min={240} max={3840} step={80} value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value) || 1280)} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">Bitrate (kbps)</span>
            <input type="number" min={300} max={12000} step={200} value={bitrateKbps} onChange={(e) => setBitrateKbps(Number(e.target.value) || 2500)} className="h-9 w-full rounded-lg border border-border bg-bg px-2 font-mono text-fg" />
          </label>
          <label className="space-y-1">
            <span className="text-muted">Rotate</span>
            <select value={rotateDeg} onChange={(e) => setRotateDeg(Number(e.target.value) as 0 | 90 | 180 | 270)} className="h-9 w-full rounded-lg border border-border bg-bg px-2 text-fg">
              <option value={0}>0°</option>
              <option value={90}>90° CW</option>
              <option value={180}>180°</option>
              <option value={270}>270° CW</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">
            <span className="text-muted">Speed:</span>
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="h-8 rounded border border-border bg-bg px-2 text-fg">
              <option value={0.5}>0.5×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={mute} onChange={(e) => setMute(e.target.checked)} className="accent-accent" />
            <span>Mute Audio Track</span>
          </label>
          <div className="ml-auto flex gap-2">
            <Button variant="primary" disabled={busy || duration === 0} onClick={() => void processVideo()}>
              <Download className="size-4" />
              {busy ? progress : 'Render & Download WebM'}
            </Button>
            <Button variant="ghost" onClick={() => setFile(null)}>
              New Video
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
