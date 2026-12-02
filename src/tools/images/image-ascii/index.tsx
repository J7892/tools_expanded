import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { rgbaToAscii } from '@/lib/image-palette';
import { downloadText, replaceExt } from '@/lib/handoff';
import { Button, Card, CopyButton, FileDropzone } from '@/components/ui/primitives';

export default function ImageAsciiTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [cols, setCols] = useState(80);
  const [charset, setCharset] = useState<'ascii' | 'blocks'>('ascii');
  const [invert, setInvert] = useState(false);
  const [ascii, setAscii] = useState('');

  useEffect(() => {
    if (!file) {
      setImgEl(null);
      setAscii('');
      return;
    }
    void loadImageElement(file).then(setImgEl);
  }, [file]);

  useEffect(() => {
    if (!imgEl) return;
    // Monospace chars are roughly twice as tall as wide, so scale height by 0.5
    const w = Math.max(16, Math.min(180, cols));
    const h = Math.max(8, Math.round((imgEl.naturalHeight / imgEl.naturalWidth) * w * 0.5));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(imgEl, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    setAscii(rgbaToAscii(data, w, h, { charset, invert }));
  }, [imgEl, cols, charset, invert]);

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to convert to ASCII art"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-4 p-3.5 text-xs">
        <div className="flex gap-1.5">
          <Button size="sm" variant={charset === 'ascii' ? 'primary' : 'secondary'} onClick={() => setCharset('ascii')}>
            Plain ASCII
          </Button>
          <Button size="sm" variant={charset === 'blocks' ? 'primary' : 'secondary'} onClick={() => setCharset('blocks')}>
            Unicode Blocks
          </Button>
        </div>

        <label className="flex items-center gap-2">
          <span className="text-muted">Width:</span>
          <input
            type="range"
            min={30}
            max={140}
            value={cols}
            onChange={(e) => setCols(Number(e.target.value))}
            className="w-28 accent-accent"
          />
          <span className="font-mono">{cols} cols</span>
        </label>

        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} className="accent-accent" />
          <span>Invert Brightness</span>
        </label>

        <div className="ml-auto flex gap-2">
          <CopyButton text={ascii} />
          <Button size="sm" onClick={() => downloadText(ascii, replaceExt(file.name, 'ascii.txt'))}>
            <Download className="size-3.5" />
            .txt
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New Image
          </Button>
        </div>
      </Card>

      <Card className="overflow-auto bg-slate-950 p-4">
        <pre className="font-mono text-[9px] leading-[1.05] text-slate-100 select-all">{ascii}</pre>
      </Card>
    </div>
  );
}
