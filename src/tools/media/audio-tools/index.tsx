import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  decodeAudioFile,
  encodeWavPcm,
  extractChannels,
  normalizeChannels,
  resampleLinear,
  reverseChannels,
  trimSilenceChannels,
} from '@/lib/audio';
import { bytesToBlob, downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

type AudioOp = 'speed' | 'normalize' | 'reverse' | 'silence' | 'mono' | 'wav';

export default function AudioTools({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [op, setOp] = useState<AudioOp>((initialPreset?.op as AudioOp) ?? 'normalize');
  const [speed, setSpeed] = useState(1.25);
  const [targetDb, setTargetDb] = useState(-1);
  const [silenceDb, setSilenceDb] = useState(-40);
  const [bitDepth, setBitDepth] = useState<16 | 24>(16);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!file) {
      setBuf(null);
      return;
    }
    void decodeAudioFile(file).then(setBuf);
  }, [file]);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const process = () => {
    if (!buf) return;
    let channels = extractChannels(buf);
    if (op === 'speed') channels = resampleLinear(channels, speed);
    else if (op === 'normalize') channels = normalizeChannels(channels, targetDb);
    else if (op === 'reverse') channels = reverseChannels(channels);
    else if (op === 'silence') channels = trimSilenceChannels(channels, silenceDb);
    else if (op === 'mono' && channels.length > 1) {
      const len = channels[0].length;
      const mono = new Float32Array(len);
      for (let i = 0; i < len; i++) {
        let sum = 0;
        for (const ch of channels) sum += ch[i];
        mono[i] = sum / channels.length;
      }
      channels = [mono];
    }

    const wav = encodeWavPcm(channels, buf.sampleRate, bitDepth);
    const blob = bytesToBlob(wav, 'audio/wav');
    setOutBlob(blob);
    setOutUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(blob);
    });
  };

  if (!file) {
    return (
      <FileDropzone
        accept="audio/*,video/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an audio file for DSP processing or WAV conversion"
      />
    );
  }

  return (
    <Card className="p-4 space-y-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'normalize', label: 'Normalize Peak' },
          { id: 'speed', label: 'Speed / Pitch' },
          { id: 'reverse', label: 'Reverse' },
          { id: 'silence', label: 'Trim Silence' },
          { id: 'mono', label: 'Mono Downmix' },
          { id: 'wav', label: 'WAV Convert' },
        ].map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={op === item.id ? 'primary' : 'secondary'}
            onClick={() => setOp(item.id as AudioOp)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {op === 'speed' && (
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Playback Speed</span>
              <span className="font-mono">{speed.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
        )}
        {op === 'normalize' && (
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Target Peak</span>
              <span className="font-mono">{targetDb} dBFS</span>
            </div>
            <input
              type="range"
              min={-12}
              max={0}
              step={0.5}
              value={targetDb}
              onChange={(e) => setTargetDb(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
        )}
        {op === 'silence' && (
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Silence Threshold</span>
              <span className="font-mono">{silenceDb} dB</span>
            </div>
            <input
              type="range"
              min={-60}
              max={-15}
              value={silenceDb}
              onChange={(e) => setSilenceDb(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
        )}
        <label className="space-y-1">
          <span className="text-muted">Output Bit Depth</span>
          <select
            value={bitDepth}
            onChange={(e) => setBitDepth(Number(e.target.value) as 16 | 24)}
            className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          >
            <option value={16}>16-bit PCM WAV</option>
            <option value={24}>24-bit PCM WAV</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" disabled={!buf} onClick={process}>
          Process Audio
        </Button>
        {outBlob && (
          <Button onClick={() => downloadBlob(outBlob, replaceExt(file.name, `${op}.wav`))}>
            <Download className="size-4" />
            Download WAV ({formatBytes(outBlob.size)})
          </Button>
        )}
        <Button variant="ghost" onClick={() => setFile(null)}>
          Change File
        </Button>
      </div>

      {outUrl && <audio src={outUrl} controls className="w-full h-9" />}
    </Card>
  );
}
