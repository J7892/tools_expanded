import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { extractPdfPagesText } from '@/lib/pdf-advanced';
import { downloadText, replaceExt } from '@/lib/handoff';
import { Button, Card, CopyButton, FileDropzone } from '@/components/ui/primitives';

export default function PdfToTextTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [pages, setPages] = useState<string[]>([]);
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) {
      setPages([]);
      return;
    }
    setBusy(true);
    void file
      .arrayBuffer()
      .then((ab) => extractPdfPagesText(new Uint8Array(ab)))
      .then(setPages)
      .finally(() => setBusy(false));
  }, [file]);

  const combined = pages
    .map((p, idx) => (includeHeaders ? `--- Page ${idx + 1} ---\n${p}` : p))
    .join('\n\n');

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to extract all selectable text"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        <span className="font-medium text-fg">{file.name}</span>
        <span className="font-mono text-muted">
          {busy ? 'Extracting…' : `${pages.length} pages · ${combined.length.toLocaleString()} chars`}
        </span>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={includeHeaders}
            onChange={(e) => setIncludeHeaders(e.target.checked)}
            className="accent-accent"
          />
          <span>Page headers</span>
        </label>
        <div className="ml-auto flex gap-2">
          <CopyButton text={combined} />
          <Button size="sm" variant="primary" disabled={!combined} onClick={() => downloadText(combined, replaceExt(file.name, 'txt'))}>
            <Download className="size-3.5" />
            Download .txt
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New PDF
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <textarea
          readOnly
          value={busy ? 'Extracting text locally…' : combined}
          className="min-h-[440px] w-full resize-y bg-surface-2/20 p-4 font-mono text-xs leading-relaxed text-fg focus:outline-none"
        />
      </Card>
    </div>
  );
}
