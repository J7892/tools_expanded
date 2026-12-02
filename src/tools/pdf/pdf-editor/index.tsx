import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, RotateCcw } from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '@/lib/pdf';
import { hexToPdfRgb, sanitizeWinAnsi } from '@/lib/pdf-advanced';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface PdfTextMark {
  kind: 'text';
  page: number; // 1-based
  nx: number; // 0..1
  ny: number; // 0..1 from top
  text: string;
  color: string;
  size: number;
}

interface PdfInkMark {
  kind: 'ink';
  page: number;
  points: Array<{ nx: number; ny: number }>;
  color: string;
  size: number;
}

type PdfMark = PdfTextMark | PdfInkMark;

export default function PdfEditorTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [sourceBytes, setSourceBytes] = useState<Uint8Array | null>(null);
  const [doc, setDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [tool, setTool] = useState<'draw' | 'text'>(
    (initialPreset?.tool as 'draw' | 'text') ?? 'draw'
  );
  const [color, setColor] = useState('#1d4ed8');
  const [size, setSize] = useState(16);
  const [textVal, setTextVal] = useState('Signed');
  const [marks, setMarks] = useState<PdfMark[]>([]);
  const [saving, setSaving] = useState(false);

  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeInkRef = useRef<PdfInkMark | null>(null);

  useEffect(() => {
    if (!file) {
      setDoc(null);
      setSourceBytes(null);
      setMarks([]);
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
      setMarks([]);
    })();
    return () => {
      void active?.destroy();
    };
  }, [file]);

  const paintOverlay = (currentMarks: PdfMark[]) => {
    const bg = bgCanvasRef.current;
    const dst = viewCanvasRef.current;
    if (!bg || !dst) return;
    dst.width = bg.width;
    dst.height = bg.height;
    const ctx = dst.getContext('2d')!;
    ctx.drawImage(bg, 0, 0);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const m of currentMarks) {
      if (m.page !== pageNum) continue;
      if (m.kind === 'text') {
        ctx.fillStyle = m.color;
        ctx.font = `600 ${Math.round(m.size * 1.5)}px Helvetica, Arial, sans-serif`;
        ctx.fillText(m.text, m.nx * dst.width, m.ny * dst.height);
      } else if (m.points.length >= 2) {
        ctx.strokeStyle = m.color;
        ctx.lineWidth = Math.max(2, m.size * 0.25);
        ctx.beginPath();
        ctx.moveTo(m.points[0].nx * dst.width, m.points[0].ny * dst.height);
        for (let i = 1; i < m.points.length; i++) {
          ctx.lineTo(m.points[i].nx * dst.width, m.points[i].ny * dst.height);
        }
        ctx.stroke();
      }
    }
  };

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    void renderPdfPageToCanvas(doc, pageNum, 1.5).then((rendered) => {
      if (cancelled) return;
      bgCanvasRef.current = rendered;
      paintOverlay(marks);
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum]);

  useEffect(() => {
    paintOverlay(marks);
  }, [marks]);

  const normPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      nx: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      ny: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  };

  const handleSave = async () => {
    if (!sourceBytes || !file) return;
    setSaving(true);
    try {
      const pdfDoc = await PDFDocument.load(sourceBytes);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      for (const m of marks) {
        const page = pages[m.page - 1];
        if (!page) continue;
        const { width, height } = page.getSize();
        const col = hexToPdfRgb(m.color);

        if (m.kind === 'text') {
          page.drawText(sanitizeWinAnsi(m.text), {
            x: m.nx * width,
            y: height - m.ny * height,
            size: m.size,
            font,
            color: col,
          });
        } else if (m.points.length >= 2) {
          for (let i = 1; i < m.points.length; i++) {
            page.drawLine({
              start: { x: m.points[i - 1].nx * width, y: height - m.points[i - 1].ny * height },
              end: { x: m.points[i].nx * width, y: height - m.points[i].ny * height },
              thickness: Math.max(1.2, m.size * 0.14),
              color: col,
            });
          }
        }
      }

      const out = await pdfDoc.save();
      downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'signed.pdf'));
    } finally {
      setSaving(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to sign or add text annotations"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2.5 p-3 text-xs">
        <Button size="sm" variant={tool === 'draw' ? 'primary' : 'secondary'} onClick={() => setTool('draw')}>
          Sign / Draw Ink
        </Button>
        <Button size="sm" variant={tool === 'text' ? 'primary' : 'secondary'} onClick={() => setTool('text')}>
          Click to Place Text
        </Button>

        {tool === 'text' && (
          <input
            value={textVal}
            onChange={(e) => setTextVal(e.target.value)}
            placeholder="Text to stamp…"
            className="h-8 w-40 rounded border border-border bg-bg px-2 text-fg"
          />
        )}

        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="h-8 w-10 rounded border border-border bg-bg p-0.5"
        />
        <input
          type="number"
          min={8}
          max={48}
          value={size}
          onChange={(e) => setSize(Math.max(8, Math.min(48, Number(e.target.value) || 14)))}
          className="h-8 w-16 rounded border border-border bg-bg px-2 font-mono text-fg"
          title="Font / stroke size"
        />

        <div className="flex items-center gap-1 ml-2">
          <Button size="sm" disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)}>
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="font-mono px-1">
            {pageNum}/{numPages}
          </span>
          <Button size="sm" disabled={pageNum >= numPages} onClick={() => setPageNum((p) => p + 1)}>
            <ChevronRight className="size-3.5" />
          </Button>
        </div>

        <div className="ml-auto flex gap-2">
          <Button size="sm" disabled={marks.length === 0} onClick={() => setMarks((m) => m.slice(0, -1))}>
            <RotateCcw className="size-3.5" />
            Undo
          </Button>
          <Button size="sm" variant="primary" disabled={saving} onClick={() => void handleSave()}>
            <Download className="size-3.5" />
            {saving ? 'Saving…' : 'Export Signed PDF'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New
          </Button>
        </div>
      </Card>

      <Card className="flex justify-center overflow-auto bg-surface-2/40 p-4">
        <canvas
          ref={viewCanvasRef}
          onPointerDown={(e) => {
            const pt = normPt(e);
            if (tool === 'text') {
              if (textVal.trim()) {
                setMarks((prev) => [
                  ...prev,
                  { kind: 'text', page: pageNum, nx: pt.nx, ny: pt.ny, text: textVal, color, size },
                ]);
              }
              return;
            }
            e.currentTarget.setPointerCapture(e.pointerId);
            const ink: PdfInkMark = { kind: 'ink', page: pageNum, points: [pt], color, size };
            activeInkRef.current = ink;
            setMarks((prev) => [...prev, ink]);
          }}
          onPointerMove={(e) => {
            if (!activeInkRef.current) return;
            activeInkRef.current.points.push(normPt(e));
            setMarks((prev) => [...prev.slice(0, -1), { ...activeInkRef.current! }]);
          }}
          onPointerUp={() => {
            activeInkRef.current = null;
          }}
          className="max-h-[72vh] max-w-full cursor-crosshair rounded border border-border shadow-sm touch-none"
        />
      </Card>
    </div>
  );
}
