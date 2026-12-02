import { useEffect, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument } from '@/lib/pdf';
import { formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

interface PdfStructureReport {
  version: string;
  pageCount: number;
  encrypted: boolean;
  formFields: Array<{ name: string; type: string }>;
  outlines: number;
  pages: Array<{ num: number; widthPt: number; heightPt: number; rotation: number }>;
}

export default function PdfStructureTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [report, setReport] = useState<PdfStructureReport | null>(null);

  useEffect(() => {
    if (!file) {
      setReport(null);
      return;
    }
    void (async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const head = new TextDecoder('latin1').decode(bytes.subarray(0, 16));
      const version = head.match(/%PDF-(\d+\.\d+)/)?.[1] ?? 'Unknown';

      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = doc.getPages().map((p, i) => {
        const { width, height } = p.getSize();
        return {
          num: i + 1,
          widthPt: Number(width.toFixed(1)),
          heightPt: Number(height.toFixed(1)),
          rotation: p.getRotation().angle,
        };
      });

      let formFields: Array<{ name: string; type: string }> = [];
      try {
        formFields = doc.getForm().getFields().map((f) => ({
          name: f.getName(),
          type: f.constructor.name.replace(/^PDF/, ''),
        }));
      } catch {
        formFields = [];
      }

      let outlines = 0;
      try {
        const pdfJs = await loadPdfJsDocument(bytes);
        const outline = await pdfJs.getOutline();
        outlines = outline?.length ?? 0;
        await pdfJs.destroy();
      } catch {
        outlines = 0;
      }

      setReport({
        version,
        pageCount: doc.getPageCount(),
        encrypted: doc.isEncrypted,
        formFields,
        outlines,
        pages,
      });
    })();
  }, [file]);

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to inspect structure, dimensions, and form fields"
      />
    );
  }

  return (
    <div className="space-y-4">
      {report && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="PDF Version" value={`PDF ${report.version}`} sub={formatBytes(file.size)} />
            <StatCard label="Pages" value={report.pageCount} sub={report.encrypted ? 'Encrypted' : 'Unencrypted'} />
            <StatCard label="Form Fields" value={report.formFields.length} />
            <StatCard label="Top Bookmarks" value={report.outlines} />
          </div>

          <div className="flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
              Inspect another PDF
            </Button>
          </div>

          <Card className="max-h-96 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 border-b border-border bg-surface-2 text-muted">
                <tr>
                  <th className="px-4 py-2">Page</th>
                  <th className="px-4 py-2">Points (pt)</th>
                  <th className="px-4 py-2">Inches (in)</th>
                  <th className="px-4 py-2">Millimeters (mm)</th>
                  <th className="px-4 py-2">Orientation</th>
                  <th className="px-4 py-2">Rotation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {report.pages.map((p) => (
                  <tr key={p.num}>
                    <td className="px-4 py-1.5 font-semibold text-fg">#{p.num}</td>
                    <td className="px-4 py-1.5">
                      {p.widthPt} × {p.heightPt}
                    </td>
                    <td className="px-4 py-1.5">
                      {(p.widthPt / 72).toFixed(2)} × {(p.heightPt / 72).toFixed(2)}
                    </td>
                    <td className="px-4 py-1.5">
                      {((p.widthPt / 72) * 25.4).toFixed(0)} × {((p.heightPt / 72) * 25.4).toFixed(0)}
                    </td>
                    <td className="px-4 py-1.5 font-sans text-muted">
                      {p.widthPt > p.heightPt ? 'Landscape' : 'Portrait'}
                    </td>
                    <td className="px-4 py-1.5 text-muted">{p.rotation}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {report.formFields.length > 0 && (
            <Card className="p-4 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                AcroForm Fields ({report.formFields.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {report.formFields.map((f, i) => (
                  <span key={`${f.name}-${i}`} className="rounded border border-border bg-bg px-2.5 py-1 font-mono text-xs">
                    {f.name} <span className="text-muted">({f.type})</span>
                  </span>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
