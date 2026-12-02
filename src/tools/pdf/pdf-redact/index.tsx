import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, RotateCcw } from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface RedactBox {
  page: number; // 1-based
  nx: number;
  ny: number;
  nw: number;
  nh: number;
}

export default function PdfRedactTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [sourceBytes, setSourceBytes] = useState<Uint8Array | null>(null);
  const [doc, setDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [draft, setDraft] = useState<RedactBox | null>(null);
  const [saving, setSaving] = useState(false);

  const bgRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<{ nx: number; ny: number } | null>(null);

  useEffect(() => {
    if (!file) {
      setDoc(null);
      setBoxes([]);
      return;
    }
    let active: pdfjsLib.PDFDocumentProxy | null = null;
    void (async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      setSourceBytes(bytes);
      active = await loadPdfJsDocument(bytes);
      setDoc(active);
      setNumPages(active.numPages);
      setPageNum(1);
      setBoxes([]);
    })();
    return () => {
      void active?.destroy();
    };
  }, [file]);

  const paint = (list: RedactBox[], activeDraft: RedactBox | null) => {
    const bg = bgRef.current;
    const dst = viewRef.current;
    if (!bg || !dst) return;
    dst.width = bg.width;
    dst.height = bg.height;
    const ctx = dst.getContext('2d')!;
    ctx.drawImage(bg, 0, 0);

    const drawBox = (b: RedactBox, isDraft: boolean) => {
      const x = Math.min(b.nx, b.nx + b.nw) * dst.width;
      const y = Math.min(b.ny, b.ny + b.nh) * dst.height;
      const w = Math.abs(b.nw) * dst.width;
      const h = Math.abs(b.nh) * dst.height;
      ctx.fillStyle = isDraft ? 'rgba(0,0,0,0.72)' : '#000000';
      ctx.fillRect(x, y, w, h);
    };
    for (const b of list) if (b.page === pageNum) drawBox(b, false);
    if (activeDraft) drawBox(activeDraft, true);
  };

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    void renderPdfPageToCanvas(doc, pageNum, 1.5).then((c) => {
      if (cancelled) return;
      bgRef.current = c;
      paint(boxes, draft);
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum]);

  useEffect(() => {
    paint(boxes, draft);
  }, [boxes, draft]);

  const normPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      nx: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      ny: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  };

  const exportSecurePdf = async () => {
    if (!sourceBytes || !doc || !file) return;
    setSaving(true);
    try {
      const srcPdf = await PDFDocument.load(sourceBytes);
      const outPdf = await PDFDocument.create();
      const redactedPages = new Set(boxes.map((b) => b.page));

      for (let p = 1; p <= numPages; p++) {
        if (!redactedPages.has(p)) {
          const [copied] = await outPdf.copyPages(srcPdf, [p - 1]);
          outPdf.addPage(copied);
          continue;
        }
        // True secure redaction: render at 2x DPI, burn solid black boxes directly into pixels, embed raster image
        const canvas = await renderPdfPageToCanvas(doc, p, 2);
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#000000';
        for (const b of boxes) {
          if (b.page !== p) continue;
          const x = Math.min(b.nx, b.nx + b.nw) * canvas.width;
          const y = Math.min(b.ny, b.ny + b.nh) * canvas.height;
          ctx.fillRect(x, y, Math.abs(b.nw) * canvas.width, Math.abs(b.nh) * canvas.height);
        }
        const blob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob((b) => (b ? res(b) : rej(new Error('Rasterize failed'))), 'image/jpeg', 0.92)
        );
        const jpg = await outPdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
        const origSize = srcPdf.getPage(p - 1).getSize();
        const page = outPdf.addPage([origSize.width, origSize.height]);
        page.drawImage(jpg, { x: 0, y: 0, width: origSize.width, height: origSize.height });
      }

      const out = await outPdf.save();
      downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'redacted.pdf'));
    } finally {
      setSaving(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to permanently redact sensitive information"
        sublabel="Redacted pages are rasterized at 2× DPI so underlying text is completely destroyed"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
        <Button size="sm" disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)}>
          <ChevronLeft className="size-3.5" />
        </Button>
        <span className="font-mono px-1">
          Page {pageNum} / {numPages}
        </span>
        <Button size="sm" disabled={pageNum >= numPages} onClick={() => setPageNum((p) => p + 1)}>
          <ChevronRight className="size-3.5" />
        </Button>

        <span className="ml-2 text-muted">Drag rectangles on the page to black out sensitive areas.</span>

        <div className="ml-auto flex gap-2">
          <Button size="sm" disabled={boxes.length === 0} onClick={() => setBoxes((b) => b.slice(0, -1))}>
            <RotateCcw className="size-3.5" />
            Undo ({boxes.length})
          </Button>
          <Button size="sm" variant="primary" disabled={saving || boxes.length === 0} onClick={() => void exportSecurePdf()}>
            <Download className="size-3.5" />
            {saving ? 'Flattening…' : 'Export Securely Redacted PDF'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New
          </Button>
        </div>
      </Card>

      <Card className="flex justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas
          ref={viewRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = normPt(e);
            startRef.current = pt;
            setDraft({ page: pageNum, nx: pt.nx, ny: pt.ny, nw: 0, nh: 0 });
          }}
          onPointerMove={(e) => {
            if (!startRef.current) return;
            const pt = normPt(e);
            setDraft({
              page: pageNum,
              nx: startRef.current.nx,
              ny: startRef.current.ny,
              nw: pt.nx - startRef.current.nx,
              nh: pt.ny - startRef.current.ny,
            });
          }}
          onPointerUp={() => {
            if (draft && (Math.abs(draft.nw) > 0.005 || Math.abs(draft.nh) > 0.005)) {
              setBoxes((prev) => [...prev, draft]);
            }
            startRef.current = null;
            setDraft(null);
          }}
          className="max-h-[72vh] max-w-full cursor-crosshair rounded border border-border shadow-sm touch-none"
        />
      </Card>
    </div>
  );
}
