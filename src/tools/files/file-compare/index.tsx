import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { formatBytes } from '@/lib/handoff';
import { Card, FileDropzone, StatCard } from '@/components/ui/primitives';

interface DiffItem {
  offset: number;
  a: number | null;
  b: number | null;
}

async function sha256(buf: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(h))
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('');
}

export default function FileCompareTool({ initialFiles }: ToolProps) {
  const [fileA, setFileA] = useState<File | null>(initialFiles?.[0] ?? null);
  const [fileB, setFileB] = useState<File | null>(initialFiles?.[1] ?? null);
  const [hashA, setHashA] = useState('');
  const [hashB, setHashB] = useState('');
  const [diffs, setDiffs] = useState<DiffItem[]>([]);
  const [totalDiffBytes, setTotalDiffBytes] = useState(0);

  useEffect(() => {
    if (!fileA || !fileB) return;
    void (async () => {
      const [abA, abB] = await Promise.all([fileA.arrayBuffer(), fileB.arrayBuffer()]);
      const [hA, hB] = await Promise.all([sha256(abA), sha256(abB)]);
      setHashA(hA);
      setHashB(hB);
      if (hA === hB && abA.byteLength === abB.byteLength) {
        setDiffs([]);
        setTotalDiffBytes(0);
        return;
      }
      const a = new Uint8Array(abA);
      const b = new Uint8Array(abB);
      const maxLen = Math.max(a.length, b.length);
      const found: DiffItem[] = [];
      let total = 0;
      for (let i = 0; i < maxLen; i++) {
        const va = i < a.length ? a[i] : null;
        const vb = i < b.length ? b[i] : null;
        if (va !== vb) {
          total++;
          if (found.length < 200) found.push({ offset: i, a: va, b: vb });
        }
      }
      setDiffs(found);
      setTotalDiffBytes(total);
    })();
  }, [fileA, fileB]);

  const identical = fileA && fileB && hashA && hashA === hashB && fileA.size === fileB.size;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted">File A</div>
          <FileDropzone
            compact
            onFiles={(f) => setFileA(f[0])}
            label={fileA ? `${fileA.name} (${formatBytes(fileA.size)})` : 'Drop File A'}
            sublabel={hashA ? `SHA-256: ${hashA.slice(0, 24)}…` : 'First file to compare'}
          />
        </Card>
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted">File B</div>
          <FileDropzone
            compact
            onFiles={(f) => setFileB(f[0])}
            label={fileB ? `${fileB.name} (${formatBytes(fileB.size)})` : 'Drop File B'}
            sublabel={hashB ? `SHA-256: ${hashB.slice(0, 24)}…` : 'Second file to compare'}
          />
        </Card>
      </div>

      {fileA && fileB && hashA && hashB && (
        <>
          <div
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
              identical
                ? 'border-success/30 bg-success/10 text-success'
                : 'border-danger/30 bg-danger/10 text-danger'
            }`}
          >
            {identical ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
            {identical
              ? 'Files are 100% byte-for-byte identical (matching SHA-256).'
              : `Files differ at ${totalDiffBytes.toLocaleString()} byte position(s).`}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Size A" value={formatBytes(fileA.size)} />
            <StatCard label="Size B" value={formatBytes(fileB.size)} />
            <StatCard label="Differing Bytes" value={totalDiffBytes.toLocaleString()} />
          </div>

          {!identical && diffs.length > 0 && (
            <Card className="max-h-96 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-border bg-surface-2 text-muted">
                  <tr>
                    <th className="px-4 py-2">Offset (Hex)</th>
                    <th className="px-4 py-2">File A</th>
                    <th className="px-4 py-2">File B</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {diffs.map((d) => (
                    <tr key={d.offset}>
                      <td className="px-4 py-1.5 text-muted">
                        0x{d.offset.toString(16).padStart(8, '0')}
                      </td>
                      <td className="px-4 py-1.5 text-fg">
                        {d.a !== null
                          ? `0x${d.a.toString(16).padStart(2, '0')} (${d.a >= 32 && d.a <= 126 ? String.fromCharCode(d.a) : '.'})`
                          : 'EOF'}
                      </td>
                      <td className="px-4 py-1.5 text-fg">
                        {d.b !== null
                          ? `0x${d.b.toString(16).padStart(2, '0')} (${d.b >= 32 && d.b <= 126 ? String.fromCharCode(d.b) : '.'})`
                          : 'EOF'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {totalDiffBytes > 200 && (
                <div className="border-t border-border px-4 py-2 text-xs text-muted">
                  Showing first 200 differing offsets out of {totalDiffBytes.toLocaleString()}.
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
