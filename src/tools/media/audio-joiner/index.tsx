import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  decodeAudioFile,
  encodeWavPcm,
  extractChannels,
  joinAudioBuffers,
} from '@/lib/audio';
import { bytesToBlob, downloadBlob, formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function AudioJoinerTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [gapSec, setGapSec] = useState(0);
  const [crossfadeSec, setCrossfadeSec] = useState(0.5);
  const [busy, setBusy] = useState(false);

  const move = (idx: number, delta: number) => {
    const t = idx + delta;
    if (t < 0 || t >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  const mergeAll = async () => {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const decoded: Array<{ channels: Float32Array[]; sampleRate: number }> = [];
      for (const f of files) {
        const b = await decodeAudioFile(f);
        decoded.push({ channels: extractChannels(b), sampleRate: b.sampleRate });
      }
      const joined = joinAudioBuffers(decoded, { gapSec, crossfadeSec });
      const wav = encodeWavPcm(joined.channels, joined.sampleRate, 16);
      downloadBlob(bytesToBlob(wav, 'audio/wav'), 'merged-audio.wav');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <FileDropzone
          accept="audio/*"
          multiple
          compact={files.length > 0}
          onFiles={(f) => setFiles((prev) => [...prev, ...f])}
          label="Drop 2 or more audio files to merge"
        />

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Gap Silence (s):</span>
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={gapSec}
              onChange={(e) => setGapSec(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-muted">Crossfade (s, when gap = 0):</span>
            <input
              type="number"
              min={0}
              max={5}
              step={0.1}
              value={crossfadeSec}
              disabled={gapSec > 0}
              onChange={(e) => setCrossfadeSec(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
            />
          </label>
          <Button variant="primary" size="sm" className="ml-auto" disabled={files.length < 2 || busy} onClick={() => void mergeAll()}>
            <Download className="size-3.5" />
            {busy ? 'Merging…' : `Merge ${files.length} Clips → WAV`}
          </Button>
        </div>
      </Card>

      {files.length > 0 && (
        <Card className="divide-y divide-border overflow-hidden">
          {files.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="flex items-center gap-3 px-4 py-2 text-xs">
              <span className="font-mono text-muted">{idx + 1}.</span>
              <span className="min-w-0 flex-1 truncate font-medium text-fg">{f.name}</span>
              <span className="font-mono text-muted">{formatBytes(f.size)}</span>
              <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}>
                <ArrowUp className="size-3.5" />
              </Button>
              <Button size="sm" variant="ghost" disabled={idx === files.length - 1} onClick={() => move(idx, 1)}>
                <ArrowDown className="size-3.5" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))}>
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
