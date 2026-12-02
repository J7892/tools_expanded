import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '@/lib/pdf';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfPresentTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [doc, setDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!file) {
      setDoc(null);
      return;
    }
    let active: pdfjsLib.PDFDocumentProxy | null = null;
    void (async () => {
      active = await loadPdfJsDocument(new Uint8Array(await file.arrayBuffer()));
      setDoc(active);
      setNumPages(active.numPages);
      setPageNum(1);
    })();
    return () => {
      void active?.destroy();
    };
  }, [file]);

  useEffect(() => {
    if (!doc || !canvasBoxRef.current) return;
    let cancelled = false;
    void renderPdfPageToCanvas(doc, pageNum, 2).then((canvas) => {
      if (cancelled || !canvasBoxRef.current) return;
      canvas.className = 'max-h-[82vh] max-w-full object-contain rounded shadow-2xl';
      canvasBoxRef.current.innerHTML = '';
      canvasBoxRef.current.appendChild(canvas);
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum]);

  useEffect(() => {
    if (!numPages) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        setPageNum((p) => Math.min(numPages, p + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setPageNum((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [numPages]);

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF deck to present fullscreen"
        sublabel="Use Space or Left/Right arrow keys to advance slides"
      />
    );
  }

  return (
    <div ref={stageRef} className="space-y-3 rounded-2xl bg-slate-950 p-4 text-slate-100">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Button size="sm" disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)}>
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="font-mono">
            Slide {pageNum} / {numPages}
          </span>
          <Button size="sm" disabled={pageNum >= numPages} onClick={() => setPageNum((p) => p + 1)}>
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="primary" onClick={() => void stageRef.current?.requestFullscreen?.()}>
            <Maximize2 className="size-3.5" />
            Fullscreen
          </Button>
          <Button size="sm" onClick={() => setFile(null)}>
            Exit
          </Button>
        </div>
      </div>

      <Card className="flex min-h-[68vh] items-center justify-center border-slate-800 bg-slate-950 p-4">
        <div ref={canvasBoxRef} />
      </Card>
    </div>
  );
}
