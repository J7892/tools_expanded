import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, ZoomIn, ZoomOut } from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '@/lib/pdf';
import { extractPdfPagesText } from '@/lib/pdf-advanced';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfViewerTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [doc, setDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.35);
  const [query, setQuery] = useState('');
  const [pagesText, setPagesText] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!file) {
      setDoc(null);
      setNumPages(0);
      setPagesText([]);
      return;
    }
    let activeDoc: pdfjsLib.PDFDocumentProxy | null = null;
    setError(null);
    void (async () => {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        activeDoc = await loadPdfJsDocument(bytes);
        setDoc(activeDoc);
        setNumPages(activeDoc.numPages);
        setPageNum(1);
        setPagesText(await extractPdfPagesText(bytes));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to open PDF');
      }
    })();
    return () => {
      void activeDoc?.destroy();
    };
  }, [file]);

  useEffect(() => {
    if (!doc || !holderRef.current) return;
    let cancelled = false;
    void renderPdfPageToCanvas(doc, pageNum, scale).then((canvas) => {
      if (cancelled || !holderRef.current) return;
      canvas.className = 'mx-auto rounded border border-border shadow-sm max-w-full h-auto';
      holderRef.current.innerHTML = '';
      holderRef.current.appendChild(canvas);
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum, scale]);

  useEffect(() => {
    if (!numPages) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setPageNum((p) => Math.min(numPages, p + 1));
      else if (e.key === 'ArrowLeft') setPageNum((p) => Math.max(1, p - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [numPages]);

  const matchingPages = query.trim()
    ? pagesText
        .map((txt, idx) => (txt.toLowerCase().includes(query.trim().toLowerCase()) ? idx + 1 : -1))
        .filter((p) => p > 0)
    : [];

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to view privately"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
        <Button size="sm" disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)}>
          <ChevronLeft className="size-3.5" />
        </Button>
        <span className="font-mono">
          Page{' '}
          <input
            type="number"
            min={1}
            max={Math.max(1, numPages)}
            value={pageNum}
            onChange={(e) =>
              setPageNum(Math.max(1, Math.min(numPages || 1, Number(e.target.value) || 1)))
            }
            className="mx-1 h-7 w-14 rounded border border-border bg-bg px-1.5 text-center font-mono text-fg"
          />{' '}
          / {numPages}
        </span>
        <Button size="sm" disabled={pageNum >= numPages} onClick={() => setPageNum((p) => p + 1)}>
          <ChevronRight className="size-3.5" />
        </Button>

        <div className="mx-1 h-4 w-px bg-border" />

        <Button size="sm" onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.2).toFixed(2))))}>
          <ZoomOut className="size-3.5" />
        </Button>
        <span className="w-12 text-center font-mono">{Math.round(scale * 100)}%</span>
        <Button size="sm" onClick={() => setScale((s) => Math.min(3, Number((s + 0.2).toFixed(2))))}>
          <ZoomIn className="size-3.5" />
        </Button>

        <div className="relative ml-2 flex items-center">
          <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find text in PDF…"
            className="h-8 w-44 rounded-lg border border-border bg-bg pl-8 pr-2 text-xs text-fg"
          />
        </div>
        {query.trim() && (
          <div className="flex flex-wrap items-center gap-1">
            {matchingPages.length === 0 ? (
              <span className="text-muted">0 matches</span>
            ) : (
              matchingPages.slice(0, 6).map((p) => (
                <Button key={p} size="sm" variant={p === pageNum ? 'primary' : 'secondary'} onClick={() => setPageNum(p)}>
                  p.{p}
                </Button>
              ))
            )}
          </div>
        )}

        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setFile(null)}>
          Close
        </Button>
      </Card>

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          {error}
        </div>
      )}

      <Card className="min-h-[60vh] overflow-auto bg-surface-2/40 p-5">
        <div ref={holderRef} />
      </Card>
    </div>
  );
}
