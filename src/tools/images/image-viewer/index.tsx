import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function ImageViewerTool({ initialFiles }: ToolProps) {
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [idx, setIdx] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rot, setRot] = useState(0);
  const [checker, setChecker] = useState(false);

  const activeFile = files[idx] ?? null;

  useEffect(() => {
    if (!activeFile) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(activeFile);
    setUrl(u);
    setZoom(1);
    setRot(0);
    return () => URL.revokeObjectURL(u);
  }, [activeFile]);

  useEffect(() => {
    if (files.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % files.length);
      else if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + files.length) % files.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [files.length]);

  if (files.length === 0) {
    return (
      <FileDropzone
        accept="image/*,.svg"
        multiple
        onFiles={(f) => {
          setFiles(f);
          setIdx(0);
        }}
        label="Drop one or more images to inspect"
        sublabel="Use Left/Right arrow keys to flip through images"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
        {files.length > 1 && (
          <div className="flex items-center gap-1">
            <Button size="sm" onClick={() => setIdx((i) => (i - 1 + files.length) % files.length)}>
              <ChevronLeft className="size-3.5" />
            </Button>
            <span className="px-1.5 font-mono text-muted">
              {idx + 1} / {files.length}
            </span>
            <Button size="sm" onClick={() => setIdx((i) => (i + 1) % files.length)}>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        )}

        <Button size="sm" onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.25).toFixed(2))))}>
          <ZoomOut className="size-3.5" />
        </Button>
        <span className="font-mono w-12 text-center">{Math.round(zoom * 100)}%</span>
        <Button size="sm" onClick={() => setZoom((z) => Math.min(5, Number((z + 0.25).toFixed(2))))}>
          <ZoomIn className="size-3.5" />
        </Button>
        <Button size="sm" onClick={() => setZoom(1)}>
          Reset
        </Button>
        <Button size="sm" onClick={() => setRot((r) => (r + 90) % 360)}>
          <RotateCw className="size-3.5" />
        </Button>
        <Button size="sm" variant={checker ? 'primary' : 'secondary'} onClick={() => setChecker((c) => !c)}>
          Alpha Grid
        </Button>

        {activeFile && (
          <span className="ml-auto truncate font-mono text-muted">
            {activeFile.name} · {dims ? `${dims.w}×${dims.h} · ` : ''}
            {formatBytes(activeFile.size)}
          </span>
        )}
        <Button size="sm" variant="ghost" onClick={() => setFiles([])}>
          Close
        </Button>
      </Card>

      <Card
        className="flex min-h-[60vh] max-h-[75vh] items-center justify-center overflow-auto p-6"
        style={
          checker
            ? {
                backgroundImage:
                  'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
              }
            : undefined
        }
      >
        {url && (
          <img
            src={url}
            alt={activeFile?.name}
            onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            style={{ transform: `scale(${zoom}) rotate(${rot}deg)` }}
            className="max-h-[68vh] max-w-full object-contain transition-transform"
          />
        )}
      </Card>
    </div>
  );
}
