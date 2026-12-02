import { useEffect, useState } from 'react';
import { Archive, Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadBlob, downloadZip, replaceExt } from '@/lib/handoff';
import { loadImageElement } from '@/lib/image';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface ExtractedFrame {
  index: number;
  blob: Blob;
  url: string;
}

export default function GifFramesTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      for (const f of frames) URL.revokeObjectURL(f.url);
    };
  }, [frames]);

  const decodeGif = async (f: File) => {
    setFile(f);
    setBusy(true);
    setNote(null);
    for (const old of frames) URL.revokeObjectURL(old.url);
    setFrames([]);

    try {
      const ImgDec = (window as unknown as { ImageDecoder?: new (init: { data: BufferSource; type: string }) => {
        tracks: { ready: Promise<void>; selectedTrack: { frameCount: number } | null };
        decode: (opts: { frameIndex: number }) => Promise<{ image: CanvasImageSource & { displayWidth: number; displayHeight: number; close: () => void } }>;
        close: () => void;
      } }).ImageDecoder;

      if (ImgDec) {
        const ab = await f.arrayBuffer();
        const decoder = new ImgDec({ data: ab, type: 'image/gif' });
        await decoder.tracks.ready;
        const count = decoder.tracks.selectedTrack?.frameCount ?? 1;
        const out: ExtractedFrame[] = [];
        for (let i = 0; i < count; i++) {
          const { image } = await decoder.decode({ frameIndex: i });
          const c = document.createElement('canvas');
          c.width = image.displayWidth;
          c.height = image.displayHeight;
          c.getContext('2d')!.drawImage(image, 0, 0);
          image.close();
          const blob = await new Promise<Blob>((res, rej) =>
            c.toBlob((b) => (b ? res(b) : rej(new Error('Encode error'))), 'image/png')
          );
          out.push({ index: i + 1, blob, url: URL.createObjectURL(blob) });
        }
        decoder.close();
        setFrames(out);
      } else {
        // Fallback for browsers without WebCodecs ImageDecoder: extract first frame
        const img = await loadImageElement(f);
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext('2d')!.drawImage(img, 0, 0);
        const blob = await new Promise<Blob>((res, rej) =>
          c.toBlob((b) => (b ? res(b) : rej(new Error('Encode error'))), 'image/png')
        );
        setFrames([{ index: 1, blob, url: URL.createObjectURL(blob) }]);
        setNote('This browser lacks WebCodecs ImageDecoder; extracted the first frame. Use Chromium/Edge/Chrome for full multi-frame GIF splitting.');
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void decodeGif(initialFiles[0]);
  }, []);

  if (!file) {
    return (
      <FileDropzone
        accept="image/gif,.gif"
        onFiles={(f) => void decodeGif(f[0])}
        label="Drop an animated GIF to split into PNG frames"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        <span className="font-medium text-fg">{file.name}</span>
        <span className="font-mono text-muted">
          {busy ? 'Decoding frames…' : `${frames.length} frame(s)`}
        </span>
        <div className="ml-auto flex gap-2">
          {frames.length > 0 && (
            <Button
              size="sm"
              variant="primary"
              onClick={() =>
                void downloadZip(
                  frames.map((fr) => ({
                    name: `frame-${String(fr.index).padStart(3, '0')}.png`,
                    data: fr.blob,
                  })),
                  replaceExt(file.name, 'frames.zip')
                )
              }
            >
              <Archive className="size-3.5" />
              Download ZIP ({frames.length})
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New GIF
          </Button>
        </div>
      </Card>

      {note && <div className="rounded-lg border border-warn/40 bg-warn/10 px-3.5 py-2 text-xs text-warn">{note}</div>}

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {frames.map((fr) => (
          <Card key={fr.index} className="p-2.5 space-y-2">
            <img src={fr.url} alt={`Frame ${fr.index}`} className="mx-auto max-h-40 rounded border border-border object-contain" />
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-muted">#{fr.index}</span>
              <Button size="sm" onClick={() => downloadBlob(fr.blob, `frame-${fr.index}.png`)}>
                <Download className="size-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
