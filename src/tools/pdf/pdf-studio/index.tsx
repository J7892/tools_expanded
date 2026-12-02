import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  CopyPlus,
  Download,
  FilePlus,
  RotateCw,
  Trash2,
} from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  buildStudioPdf,
  loadPdfJsDocument,
  renderPdfPageToCanvas,
} from '@/lib/pdf';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

interface PageCardItem {
  uid: string;
  sourceIndex: number; // -1 = blank
  label: string;
  rotation: number;
  thumbUrl: string | null;
}

export default function PdfStudioTool({ initialFiles, initialPreset }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [sourceBytes, setSourceBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<PageCardItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (cancelled) return;
        setSourceBytes(bytes);

        const pdfDoc = await loadPdfJsDocument(bytes);
        const count = pdfDoc.numPages;
        const items: PageCardItem[] = [];

        for (let i = 1; i <= count; i++) {
          if (cancelled) break;
          const canvas = await renderPdfPageToCanvas(pdfDoc, i, 0.45);
          const thumbUrl = canvas.toDataURL('image/jpeg', 0.72);
          items.push({
            uid: `p-${i}-${Math.random()}`,
            sourceIndex: i - 1,
            label: `Page ${i}`,
            rotation: 0,
            thumbUrl,
          });
        }
        await pdfDoc.destroy();
        if (!cancelled) {
          setPages(initialPreset?.autoReverse ? items.reverse() : items);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to render PDF');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file]);

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const rotate = (idx: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const duplicate = (idx: number) => {
    setPages((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, { ...prev[idx], uid: `dup-${Date.now()}-${Math.random()}` });
      return next;
    });
  };

  const remove = (idx: number) => {
    setPages((prev) => prev.filter((_, i) => i !== idx));
  };

  const addBlank = () => {
    setPages((prev) => [
      ...prev,
      {
        uid: `blank-${Date.now()}`,
        sourceIndex: -1,
        label: 'Blank page',
        rotation: 0,
        thumbUrl: null,
      },
    ]);
  };

  const handleSave = async () => {
    if (!file || !sourceBytes || pages.length === 0) return;
    setSaving(true);
    try {
      const outBytes = await buildStudioPdf(
        sourceBytes,
        pages.map((p) => ({ sourceIndex: p.sourceIndex, rotation: p.rotation }))
      );
      downloadBlob(
        bytesToBlob(outBytes, 'application/pdf'),
        replaceExt(file.name, 'edited.pdf')
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to organize pages"
        sublabel="Reorder, rotate, duplicate, reverse, insert blank pages, or remove pages"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3.5">
        <Button
          size="sm"
          onClick={() => setPages((p) => p.map((x) => ({ ...x, rotation: (x.rotation + 90) % 360 })))}
        >
          <RotateCw className="size-3.5" />
          Rotate All 90°
        </Button>
        <Button size="sm" onClick={() => setPages((p) => [...p].reverse())}>
          <ArrowLeftRight className="size-3.5" />
          Reverse Order
        </Button>
        <Button size="sm" onClick={addBlank}>
          <FilePlus className="size-3.5" />
          Add Blank Page
        </Button>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="primary"
            disabled={saving || pages.length === 0}
            onClick={() => void handleSave()}
          >
            <Download className="size-3.5" />
            {saving ? 'Building…' : `Export PDF (${pages.length} pages)`}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            Open another
          </Button>
        </div>
      </Card>

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <Card className="p-10 text-center text-sm text-muted">Rendering page thumbnails locally…</Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {pages.map((p, idx) => (
            <Card key={p.uid} className="flex flex-col overflow-hidden p-2.5">
              <div className="flex h-44 items-center justify-center overflow-hidden rounded-lg bg-surface-2/60 p-2">
                {p.thumbUrl ? (
                  <img
                    src={p.thumbUrl}
                    alt={p.label}
                    style={{ transform: `rotate(${p.rotation}deg)` }}
                    className="max-h-full max-w-full rounded shadow-xs transition-transform"
                  />
                ) : (
                  <div className="flex h-36 w-28 items-center justify-center rounded border border-dashed border-border-strong bg-white text-xs text-slate-400">
                    Blank
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-mono font-medium text-fg">#{idx + 1}</span>
                <span className="text-muted">
                  {p.label}
                  {p.rotation ? ` (${p.rotation}°)` : ''}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-1 border-t border-border pt-2">
                <div className="flex gap-0.5">
                  <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)}>
                    <ArrowLeft className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={idx === pages.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>
                <div className="flex gap-0.5">
                  <Button size="sm" variant="ghost" onClick={() => rotate(idx)} title="Rotate 90°">
                    <RotateCw className="size-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => duplicate(idx)} title="Duplicate">
                    <CopyPlus className="size-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(idx)} title="Delete">
                    <Trash2 className="size-3.5 text-danger" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
