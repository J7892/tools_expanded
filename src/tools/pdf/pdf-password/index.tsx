import { useState } from 'react';
import { Download } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '@/registry/types';
import { renderPdfPageToBlob } from '@/lib/pdf';
import { bytesToBlob, downloadBlob, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone } from '@/components/ui/primitives';

export default function PdfPasswordTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [password, setPassword] = useState('');
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unlock = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());

      // Fast path: if only owner-restricted (no user open password), try pdf-lib ignoreEncryption copy
      if (!password) {
        try {
          const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
          if (!src.isEncrypted) {
            const out = await src.save();
            downloadBlob(bytesToBlob(out, 'application/pdf'), replaceExt(file.name, 'unlocked.pdf'));
            setStatus('PDF had no user encryption — saved clean copy.');
            return;
          }
        } catch {
          // Fall through to PDF.js password decryption path
        }
      }

      const task = pdfjsLib.getDocument({
        data: new Uint8Array(bytes),
        password: password || undefined,
        isEvalSupported: false,
      });
      const pdfJs = await task.promise;
      const out = await PDFDocument.create();

      for (let i = 1; i <= pdfJs.numPages; i++) {
        setStatus(`Decrypting & rebuilding page ${i} / ${pdfJs.numPages}…`);
        const pageObj = await pdfJs.getPage(i);
        const vp = pageObj.getViewport({ scale: 1 });
        const blob = await renderPdfPageToBlob(pdfJs, i, { scale, format: 'image/jpeg', quality: 0.93 });
        const jpg = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
        const page = out.addPage([vp.width, vp.height]);
        page.drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
      }
      await pdfJs.destroy();

      const outBytes = await out.save();
      downloadBlob(bytesToBlob(outBytes, 'application/pdf'), replaceExt(file.name, 'unlocked.pdf'));
      setStatus('Unlocked PDF rebuilt locally with all password and print/copy restrictions removed.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Incorrect password or unsupported encryption.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-4 space-y-4 text-xs">
      <FileDropzone
        accept="application/pdf,.pdf"
        compact={Boolean(file)}
        onFiles={(f) => {
          setFile(f[0]);
          setError(null);
          setStatus(null);
        }}
        label={file ? file.name : 'Drop a password-protected or restricted PDF to unlock'}
        sublabel="Decrypted 100% locally in memory — your password never leaves this tab"
      />

      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 flex-1 min-w-52">
          <span className="font-medium text-muted">PDF Password (leave blank for owner-only restrictions)</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password if required…"
            className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Rebuild DPI</span>
          <select
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="h-9 rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
          >
            <option value={1.5}>108 DPI</option>
            <option value={2}>144 DPI (Recommended)</option>
            <option value={3}>216 DPI (High)</option>
          </select>
        </label>
        <Button variant="primary" disabled={!file || busy} onClick={() => void unlock()}>
          <Download className="size-4" />
          {busy ? 'Unlocking…' : 'Unlock & Download PDF'}
        </Button>
      </div>

      {error && <div className="text-danger">{error}</div>}
      {status && <div className="text-success">{status}</div>}
    </Card>
  );
}
