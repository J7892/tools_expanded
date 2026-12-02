import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '@/lib/pdf';
import { extractPdfPagesText } from '@/lib/pdf-advanced';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function PdfCompareTool({ initialFiles }: ToolProps) {
  const [fileA, setFileA] = useState<File | null>(initialFiles?.[0] ?? null);
  const [fileB, setFileB] = useState<File | null>(initialFiles?.[1] ?? null);
  const [docA, setDocA] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [docB, setDocB] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [textA, setTextA] = useState<string[]>([]);
  const [textB, setTextB] = useState<string[]>([]);
  const [pageNum, setPageNum] = useState(1);
  const [view, setView] = useState<'visual' | 'text'>('visual');
  const [diffPct, setDiffPct] = useState<number | null>(null);
  const diffCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fileA) return;
    let active: pdfjsLib.PDFDocumentProxy | null = null;
    void (async () => {
      const b = new Uint8Array(await fileA.arrayBuffer());
      active = await loadPdfJsDocument(b);
      setDocA(active);
      setTextA(await extractPdfPagesText(b));
      setPageNum(1);
    })();
    return () => {
      void active?.destroy();
    };
  }, [fileA]);

  useEffect(() => {
    if (!fileB) return;
    let active: pdfjsLib.PDFDocumentProxy | null = null;
    void (async () => {
      const b = new Uint8Array(await fileB.arrayBuffer());
      active = await loadPdfJsDocument(b);
      setDocB(active);
      setTextB(await extractPdfPagesText(b));
      setPageNum(1);
    })();
    return () => {
      void active?.destroy();
    };
  }, [fileB]);

  const maxPages = Math.max(docA?.numPages ?? 0, docB?.numPages ?? 0);

  useEffect(() => {
    if (view !== 'visual' || !docA || !docB || !diffCanvasRef.current) return;
    if (pageNum > docA.numPages || pageNum > docB.numPages) {
      setDiffPct(100);
      return;
    }
    let cancelled = false;
    void (async () => {
      const [cA, cB] = await Promise.all([
        renderPdfPageToCanvas(docA, pageNum, 1.3),
        renderPdfPageToCanvas(docB, pageNum, 1.3),
      ]);
      if (cancelled || !diffCanvasRef.current) return;
      const w = Math.max(cA.width, cB.width);
      const h = Math.max(cA.height, cB.height);
      const pA = document.createElement('canvas');
      const pB = document.createElement('canvas');
      pA.width = pB.width = w;
      pA.height = pB.height = h;
      const ctxA = pA.getContext('2d')!;
      const ctxB = pB.getContext('2d')!;
      ctxA.fillStyle = '#ffffff';
      ctxB.fillStyle = '#ffffff';
      ctxA.fillRect(0, 0, w, h);
      ctxB.fillRect(0, 0, w, h);
      ctxA.drawImage(cA, 0, 0);
      ctxB.drawImage(cB, 0, 0);

      const dA = ctxA.getImageData(0, 0, w, h).data;
      const dB = ctxB.getImageData(0, 0, w, h).data;
      const outCanvas = diffCanvasRef.current;
      outCanvas.width = w;
      outCanvas.height = h;
      const octx = outCanvas.getContext('2d')!;
      const out = octx.createImageData(w, h);
      let diffs = 0;

      for (let i = 0; i < dA.length; i += 4) {
        const delta =
          Math.abs(dA[i] - dB[i]) +
          Math.abs(dA[i + 1] - dB[i + 1]) +
          Math.abs(dA[i + 2] - dB[i + 2]);
        if (delta > 20) {
          diffs++;
          out.data[i] = 220;
          out.data[i + 1] = 38;
          out.data[i + 2] = 38;
          out.data[i + 3] = 255;
        } else {
          out.data[i] = Math.round(dA[i] * 0.85 + 35);
          out.data[i + 1] = Math.round(dA[i + 1] * 0.85 + 35);
          out.data[i + 2] = Math.round(dA[i + 2] * 0.85 + 35);
          out.data[i + 3] = 255;
        }
      }
      octx.putImageData(out, 0, 0);
      setDiffPct((diffs / (w * h)) * 100);
    })();
    return () => {
      cancelled = true;
    };
  }, [view, docA, docB, pageNum]);

  const linesA = (textA[pageNum - 1] ?? '').split(/\r?\n/);
  const linesB = (textB[pageNum - 1] ?? '').split(/\r?\n/);
  const setA = new Set(linesA);
  const setB = new Set(linesB);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-3.5">
          <FileDropzone
            accept="application/pdf,.pdf"
            compact
            onFiles={(f) => setFileA(f[0])}
            label={fileA ? `PDF A: ${fileA.name}` : 'Drop PDF A (Original)'}
          />
        </Card>
        <Card className="p-3.5">
          <FileDropzone
            accept="application/pdf,.pdf"
            compact
            onFiles={(f) => setFileB(f[0])}
            label={fileB ? `PDF B: ${fileB.name}` : 'Drop PDF B (Revised)'}
          />
        </Card>
      </div>

      {docA && docB && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="PDF A Pages" value={docA.numPages} />
            <StatCard label="PDF B Pages" value={docB.numPages} />
            <StatCard
              label={`Page ${pageNum} Visual Diff`}
              value={diffPct !== null ? `${diffPct.toFixed(2)}%` : '—'}
              sub="Red pixels mark changes"
            />
          </div>

          <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
            <Button size="sm" variant={view === 'visual' ? 'primary' : 'secondary'} onClick={() => setView('visual')}>
              Visual Pixel Diff
            </Button>
            <Button size="sm" variant={view === 'text' ? 'primary' : 'secondary'} onClick={() => setView('text')}>
              Page Text Diff
            </Button>

            <div className="ml-auto flex items-center gap-1.5">
              <Button size="sm" disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)}>
                <ChevronLeft className="size-3.5" />
              </Button>
              <span className="font-mono">
                Page {pageNum} / {maxPages}
              </span>
              <Button size="sm" disabled={pageNum >= maxPages} onClick={() => setPageNum((p) => p + 1)}>
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </Card>

          {view === 'visual' ? (
            <Card className="flex justify-center overflow-auto bg-surface-2/40 p-4">
              <canvas ref={diffCanvasRef} className="max-h-[70vh] max-w-full rounded border border-border bg-white shadow-sm" />
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-4 space-y-1 font-mono text-xs">
                <div className="mb-2 font-sans font-semibold text-muted">PDF A — Page {pageNum}</div>
                {linesA.map((l, i) => (
                  <div
                    key={i}
                    className={!setB.has(l) && l.trim() ? 'rounded bg-danger/15 px-1.5 text-danger' : 'px-1.5 text-fg'}
                  >
                    {l || '\u00a0'}
                  </div>
                ))}
              </Card>
              <Card className="p-4 space-y-1 font-mono text-xs">
                <div className="mb-2 font-sans font-semibold text-muted">PDF B — Page {pageNum}</div>
                {linesB.map((l, i) => (
                  <div
                    key={i}
                    className={!setA.has(l) && l.trim() ? 'rounded bg-success/15 px-1.5 text-success' : 'px-1.5 text-fg'}
                  >
                    {l || '\u00a0'}
                  </div>
                ))}
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
