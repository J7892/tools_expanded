import { useEffect, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { sniffBytes, type SniffResult } from '@/lib/file-sniff';
import { formatBytes } from '@/lib/handoff';
import { Button, Card, CopyButton, FileDropzone, StatCard } from '@/components/ui/primitives';

async function digestHex(algo: 'SHA-256' | 'SHA-512' | 'SHA-1', buf: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest(algo, buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function formatHexPreview(bytes: Uint8Array): string {
  const limit = Math.min(bytes.length, 256);
  const lines: string[] = [];
  for (let offset = 0; offset < limit; offset += 16) {
    const slice = bytes.subarray(offset, Math.min(offset + 16, limit));
    const addr = offset.toString(16).padStart(8, '0');
    const hex = Array.from(slice)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ')
      .padEnd(16 * 3 - 1, ' ');
    const ascii = Array.from(slice)
      .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
      .join('');
    lines.push(`${addr}  ${hex}  |${ascii}|`);
  }
  return lines.join('\n');
}

export default function FileInspectorTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [sniff, setSniff] = useState<SniffResult | null>(null);
  const [hashes, setHashes] = useState<{ sha256: string; sha512: string; sha1: string } | null>(null);
  const [hexDump, setHexDump] = useState('');
  const [expectedHash, setExpectedHash] = useState('');

  useEffect(() => {
    if (!file) return;
    setHashes(null);
    void (async () => {
      const ab = await file.arrayBuffer();
      const bytes = new Uint8Array(ab);
      setSniff(sniffBytes(bytes, file.name));
      setHexDump(formatHexPreview(bytes));
      const [sha256, sha512, sha1] = await Promise.all([
        digestHex('SHA-256', ab),
        digestHex('SHA-512', ab),
        digestHex('SHA-1', ab),
      ]);
      setHashes({ sha256, sha512, sha1 });
    })();
  }, [file]);

  if (!file) {
    return (
      <FileDropzone
        onFiles={(f) => setFile(f[0])}
        label="Drop any file to inspect magic bytes, hashes, and hex header"
      />
    );
  }

  const normalizedExpected = expectedHash.trim().toLowerCase();
  const hashMatch =
    normalizedExpected.length > 0 &&
    hashes !== null &&
    (normalizedExpected === hashes.sha256 ||
      normalizedExpected === hashes.sha512 ||
      normalizedExpected === hashes.sha1);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="File Name" value={file.name} />
        <StatCard label="Size" value={formatBytes(file.size)} sub={`${file.size.toLocaleString()} bytes`} />
        <StatCard
          label="Detected Format"
          value={sniff?.format ?? '…'}
          sub={sniff ? `${sniff.mime} (${sniff.source})` : undefined}
        />
        <StatCard label="Browser MIME" value={file.type || '(empty)'} />
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Cryptographic Checksums (Web Crypto)
          </h2>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            Inspect another file
          </Button>
        </div>

        {hashes ? (
          <div className="space-y-2.5 text-xs">
            {(['sha256', 'sha512', 'sha1'] as const).map((k) => (
              <div key={k} className="flex items-center gap-2 rounded-lg border border-border bg-bg px-3 py-2">
                <span className="w-16 shrink-0 font-semibold uppercase text-muted">{k}</span>
                <code className="min-w-0 flex-1 break-all font-mono text-fg">{hashes[k]}</code>
                <CopyButton text={hashes[k]} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted">Computing hashes…</p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <input
            value={expectedHash}
            onChange={(e) => setExpectedHash(e.target.value)}
            placeholder="Paste expected SHA-256 / SHA-512 / SHA-1 to verify…"
            className="h-9 flex-1 min-w-60 rounded-lg border border-border bg-bg px-3 font-mono text-xs text-fg"
          />
          {normalizedExpected && (
            <span
              className={
                hashMatch
                  ? 'rounded-md bg-success/10 px-2.5 py-1 text-xs font-semibold text-success'
                  : 'rounded-md bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger'
              }
            >
              {hashMatch ? 'Checksum Matches' : 'Mismatch'}
            </span>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-border px-4 py-2 text-xs font-medium text-muted">
          Header Hex Dump (first 256 bytes)
        </div>
        <pre className="overflow-x-auto bg-surface-2/40 p-4 font-mono text-xs leading-relaxed text-fg">
          {hexDump}
        </pre>
      </Card>
    </div>
  );
}
