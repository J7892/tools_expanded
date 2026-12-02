import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, ShieldOff } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import {
  convertImageBlob,
  extractImageMetadata,
  loadImageElement,
  stripMetadataLossless,
  type ExifEntry,
} from '@/lib/image';
import { sniffBytes } from '@/lib/file-sniff';
import { bytesToBlob, downloadBlob, formatBytes, replaceExt } from '@/lib/handoff';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function ImageMetadataTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [entries, setEntries] = useState<ExifEntry[]>([]);
  const [dims, setDims] = useState<string>('—');
  const [formatLabel, setFormatLabel] = useState<string>('—');
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    setStatus(null);
    void (async () => {
      const buf = new Uint8Array(await file.arrayBuffer());
      setBytes(buf);
      const sniff = sniffBytes(buf, file.name);
      setFormatLabel(`${sniff.format} (${sniff.mime})`);
      setEntries(extractImageMetadata(buf));
      try {
        const img = await loadImageElement(file);
        setDims(`${img.naturalWidth} × ${img.naturalHeight}`);
      } catch {
        setDims('—');
      }
    })();
  }, [file]);

  const handleScrub = async () => {
    if (!file || !bytes) return;
    const lossless = stripMetadataLossless(bytes);
    if (lossless) {
      const cleanBlob = bytesToBlob(lossless.bytes, file.type || 'application/octet-stream');
      const ext = file.name.split('.').pop() ?? 'jpg';
      downloadBlob(cleanBlob, replaceExt(file.name, `clean.${ext}`));
      setStatus(
        `Losslessly stripped ${lossless.removedSegments} metadata segment(s) (${formatBytes(
          bytes.length - lossless.bytes.length
        )} removed, pixels untouched).`
      );
      return;
    }
    // Fallback canvas re-encode strips all non-pixel data for WebP/other formats
    const res = await convertImageBlob(file, { format: 'image/png' });
    downloadBlob(res.blob, replaceExt(file.name, 'clean.png'));
    setStatus('Re-encoded via Canvas to strip all non-pixel metadata.');
  };

  if (!file) {
    return (
      <FileDropzone
        accept="image/*"
        onFiles={(f) => setFile(f[0])}
        label="Drop an image to inspect & scrub EXIF / GPS metadata"
        sublabel="JPEG & PNG metadata is stripped losslessly without re-encoding pixels"
      />
    );
  }

  const hasGps = entries.some((e) => e.group === 'GPS');

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Dimensions" value={dims} sub={formatLabel} />
        <StatCard label="File Size" value={formatBytes(file.size)} sub={file.name} />
        <StatCard
          label="Metadata Tags"
          value={entries.length}
          sub={hasGps ? 'GPS location present!' : 'No GPS coordinates found'}
        />
      </div>

      {hasGps && (
        <div className="flex items-center gap-2.5 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            This image contains embedded <strong>GPS coordinates</strong>. Click &ldquo;Strip
            Metadata&rdquo; before sharing publicly.
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => void handleScrub()}>
          <ShieldOff className="size-4" />
          Strip All Metadata &amp; Download
        </Button>
        <Button variant="ghost" onClick={() => setFile(null)}>
          Inspect another image
        </Button>
      </div>

      {status && (
        <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{status}</span>
          <Download className="ml-auto size-3.5 opacity-60" />
        </div>
      )}

      <Card className="overflow-hidden">
        {entries.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted">
            No EXIF, GPS, or PNG text metadata tags detected in this file.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-2/60 text-muted">
              <tr>
                <th className="px-4 py-2.5 font-medium">Group</th>
                <th className="px-4 py-2.5 font-medium">Tag</th>
                <th className="px-4 py-2.5 font-medium">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((e, i) => (
                <tr key={`${e.group}-${e.tag}-${i}`}>
                  <td className="px-4 py-2 font-mono text-muted">{e.group}</td>
                  <td className="px-4 py-2 font-medium text-fg">{e.tag}</td>
                  <td className="px-4 py-2 font-mono text-fg break-all">{e.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
