import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { textToPdfBytes } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob } from '@/lib/handoff';
import { Button, Card } from '@/components/ui/primitives';

export default function TextToPdfTool({ initialFiles, initialPreset }: ToolProps) {
  const [title, setTitle] = useState('LocalKit Document');
  const [body, setBody] = useState(
    'Type or paste your notes, Markdown, or plain text here to compile a clean, selectable-text PDF completely inside your browser.\n\nNo cloud rendering engines and zero file uploads.'
  );
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [fontFamily, setFontFamily] = useState<'helvetica' | 'times' | 'courier'>('helvetica');
  const [fontSize, setFontSize] = useState(11);
  const [pageNumbers, setPageNumbers] = useState(true);
  const [stripSyntax, setStripSyntax] = useState(Boolean(initialPreset?.stripMd));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    setTitle(f.name.replace(/\.[^.]+$/, ''));
    void f.text().then(setBody);
  }, [initialFiles]);

  const generate = async () => {
    setBusy(true);
    try {
      const cleanedBody = stripSyntax
        ? body
            .replace(/<[^>]+>/g, '')
            .replace(/^#{1,6}\s+/gm, '')
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
        : body;
      const bytes = await textToPdfBytes([{ title: title.trim() || undefined, body: cleanedBody }], {
        pageSize,
        fontFamily,
        fontSize,
        margin: 54,
        pageNumbers,
      });
      downloadBlob(bytesToBlob(bytes, 'application/pdf'), `${(title || 'document').toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3 text-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1">
            <span className="font-medium text-muted">Document Title (optional)</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Page Size</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter')}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Font</span>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value as 'helvetica' | 'times' | 'courier')}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
            >
              <option value="helvetica">Helvetica (Sans)</option>
              <option value="times">Times Roman (Serif)</option>
              <option value="courier">Courier (Monospace)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Font Size (pt)</span>
            <input
              type="number"
              min={8}
              max={24}
              value={fontSize}
              onChange={(e) => setFontSize(Math.max(8, Math.min(24, Number(e.target.value) || 11)))}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 font-mono text-fg"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={pageNumbers} onChange={(e) => setPageNumbers(e.target.checked)} className="accent-accent" />
            <span>Include page numbers</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={stripSyntax} onChange={(e) => setStripSyntax(e.target.checked)} className="accent-accent" />
            <span>Strip Markdown/HTML tags</span>
          </label>
          <Button variant="primary" size="sm" className="ml-auto" disabled={busy} onClick={() => void generate()}>
            <Download className="size-3.5" />
            {busy ? 'Building PDF…' : 'Export PDF'}
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="min-h-[380px] w-full resize-y bg-transparent p-4 text-sm leading-relaxed text-fg focus:outline-none"
        />
      </Card>
    </div>
  );
}
