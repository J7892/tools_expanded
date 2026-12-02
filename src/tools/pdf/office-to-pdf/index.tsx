import { useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { extractOfficeSections, textToPdfBytes } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function OfficeToPdfTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [preview, setPreview] = useState<Array<{ title?: string; body: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadFile = async (f: File) => {
    setFile(f);
    setError(null);
    try {
      const ext = f.name.toLowerCase().endsWith('.pptx') ? 'pptx' : 'docx';
      const sections = extractOfficeSections(new Uint8Array(await f.arrayBuffer()), ext);
      setPreview(sections);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not parse Office XML archive');
      setPreview([]);
    }
  };

  const handleConvert = async () => {
    if (!file || preview.length === 0) return;
    setBusy(true);
    try {
      const pdfBytes = await textToPdfBytes(preview, {
        pageSize: 'a4',
        fontFamily: 'helvetica',
        fontSize: 11,
        margin: 54,
        pageNumbers: true,
      });
      downloadBlob(bytesToBlob(pdfBytes, 'application/pdf'), replaceExt(file.name, 'pdf'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <FileDropzone
          accept=".docx,.pptx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation"
          compact={Boolean(file)}
          onFiles={(f) => void loadFile(f[0])}
          label={file ? file.name : 'Drop a Word (.docx) or PowerPoint (.pptx) file'}
          sublabel="Unpacks Office Open XML locally via fflate — text stays 100% offline"
        />

        {error && <div className="text-danger">{error}</div>}

        {preview.length > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-muted">Extracted {preview.length} section(s) / slide(s)</span>
            <Button variant="primary" disabled={busy} onClick={() => void handleConvert()}>
              <Download className="size-4" />
              {busy ? 'Generating PDF…' : 'Download PDF'}
            </Button>
          </div>
        )}
      </Card>

      {preview.length > 0 && (
        <Card className="max-h-96 overflow-auto p-4 space-y-4">
          {preview.map((sec, i) => (
            <div key={i} className="space-y-1 border-b border-border pb-3 last:border-b-0">
              {sec.title && <div className="text-xs font-semibold text-accent">{sec.title}</div>}
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-fg">{sec.body}</pre>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
