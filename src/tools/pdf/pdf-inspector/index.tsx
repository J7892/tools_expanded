import { useEffect, useState } from 'react';
import { Download, ShieldOff } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfInspectorTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [creator, setCreator] = useState('');
  const [producer, setProducer] = useState('');
  const [dates, setDates] = useState<{ created?: string; modified?: string }>({});

  useEffect(() => {
    if (!file) {
      setBytes(null);
      return;
    }
    void (async () => {
      const buf = new Uint8Array(await file.arrayBuffer());
      setBytes(buf);
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setTitle(doc.getTitle() ?? '');
      setAuthor(doc.getAuthor() ?? '');
      setSubject(doc.getSubject() ?? '');
      setKeywords(doc.getKeywords() ?? '');
      setCreator(doc.getCreator() ?? '');
      setProducer(doc.getProducer() ?? '');
      setDates({
        created: doc.getCreationDate()?.toISOString(),
        modified: doc.getModificationDate()?.toISOString(),
      });
    })();
  }, [file]);

  const saveMeta = async (scrub: boolean) => {
    if (!file || !bytes) return;
    const doc = await PDFDocument.load(bytes);
    if (scrub) {
      doc.setTitle('');
      doc.setAuthor('');
      doc.setSubject('');
      doc.setKeywords([]);
      doc.setCreator('');
      doc.setProducer('');
      doc.setCreationDate(new Date(0));
      doc.setModificationDate(new Date(0));
    } else {
      doc.setTitle(title);
      doc.setAuthor(author);
      doc.setSubject(subject);
      doc.setKeywords(keywords.split(',').map((k) => k.trim()).filter(Boolean));
      doc.setCreator(creator);
      doc.setProducer(producer);
    }
    const out = await doc.save();
    downloadBlob(
      bytesToBlob(out, 'application/pdf'),
      replaceExt(file.name, scrub ? 'scrubbed.pdf' : 'metadata-updated.pdf')
    );
  };

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to inspect, edit, or scrub metadata"
      />
    );
  }

  return (
    <Card className="p-4 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <div className="text-sm font-semibold text-fg">{file.name}</div>
          <div className="text-muted">
            Created: {dates.created ?? '—'} · Modified: {dates.modified ?? '—'}
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
          Open another PDF
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { label: 'Title', val: title, set: setTitle },
          { label: 'Author', val: author, set: setAuthor },
          { label: 'Subject', val: subject, set: setSubject },
          { label: 'Keywords (comma-separated)', val: keywords, set: setKeywords },
          { label: 'Creator App', val: creator, set: setCreator },
          { label: 'Producer Engine', val: producer, set: setProducer },
        ].map((f) => (
          <label key={f.label} className="space-y-1">
            <span className="font-medium text-muted">{f.label}</span>
            <input
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
            />
          </label>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="primary" onClick={() => void saveMeta(false)}>
          <Download className="size-4" />
          Save Updated Metadata
        </Button>
        <Button variant="danger" onClick={() => void saveMeta(true)}>
          <ShieldOff className="size-4" />
          Scrub All Metadata &amp; Download
        </Button>
      </div>
    </Card>
  );
}
