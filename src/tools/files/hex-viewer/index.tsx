import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { formatBytes } from '@/lib/handoff';
import { Button, Card, FileDropzone, cn } from '@/components/ui/primitives';

const PAGE_BYTES = 512; // 32 rows × 16 bytes

export default function HexViewerTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageOffset, setPageOffset] = useState(0);
  const [selectedOffset, setSelectedOffset] = useState<number>(0);
  const [jumpInput, setJumpInput] = useState('0x0');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMsg, setSearchMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    setPageOffset(0);
    setSelectedOffset(0);
    setSearchMsg(null);
    void file.arrayBuffer().then((ab) => setBytes(new Uint8Array(ab)));
  }, [file]);

  const inspector = useMemo(() => {
    if (!bytes || selectedOffset < 0 || selectedOffset >= bytes.length) return null;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const rem = bytes.length - selectedOffset;
    const b = bytes[selectedOffset];
    return {
      offsetHex: `0x${selectedOffset.toString(16).toUpperCase().padStart(8, '0')}`,
      uint8: b,
      int8: view.getInt8(selectedOffset),
      bin: b.toString(2).padStart(8, '0'),
      uint16LE: rem >= 2 ? view.getUint16(selectedOffset, true) : null,
      uint16BE: rem >= 2 ? view.getUint16(selectedOffset, false) : null,
      uint32LE: rem >= 4 ? view.getUint32(selectedOffset, true) : null,
      uint32BE: rem >= 4 ? view.getUint32(selectedOffset, false) : null,
      float32LE: rem >= 4 ? view.getFloat32(selectedOffset, true) : null,
    };
  }, [bytes, selectedOffset]);

  const jumpTo = () => {
    if (!bytes) return;
    const trimmed = jumpInput.trim();
    const parsed = trimmed.toLowerCase().startsWith('0x')
      ? parseInt(trimmed, 16)
      : parseInt(trimmed, 10);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed >= bytes.length) return;
    setSelectedOffset(parsed);
    setPageOffset(Math.floor(parsed / PAGE_BYTES) * PAGE_BYTES);
  };

  const runSearch = () => {
    if (!bytes || !searchQuery.trim()) return;
    const q = searchQuery.trim();
    let needle: Uint8Array;
    if (/^([0-9a-f]{2}\s*)+$/i.test(q)) {
      const hexPairs = q.replace(/\s+/g, '').match(/.{2}/g) ?? [];
      needle = new Uint8Array(hexPairs.map((h) => parseInt(h, 16)));
    } else {
      needle = new TextEncoder().encode(q);
    }
    if (needle.length === 0) return;

    const start = Math.min(selectedOffset + 1, bytes.length);
    const findFrom = (from: number) => {
      outer: for (let i = from; i <= bytes.length - needle.length; i++) {
        for (let j = 0; j < needle.length; j++) {
          if (bytes[i + j] !== needle[j]) continue outer;
        }
        return i;
      }
      return -1;
    };

    let found = findFrom(start);
    if (found === -1 && start > 0) found = findFrom(0);
    if (found >= 0) {
      setSelectedOffset(found);
      setPageOffset(Math.floor(found / PAGE_BYTES) * PAGE_BYTES);
      setSearchMsg(`Found at 0x${found.toString(16).toUpperCase()}`);
    } else {
      setSearchMsg('Not found');
    }
  };

  if (!file || !bytes) {
    return (
      <FileDropzone
        onFiles={(f) => setFile(f[0])}
        label="Drop any binary file to inspect in Hex + ASCII"
      />
    );
  }

  const endOffset = Math.min(bytes.length, pageOffset + PAGE_BYTES);
  const rowCount = Math.ceil((endOffset - pageOffset) / 16);

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2.5 p-3 text-xs">
        <span className="font-medium text-fg truncate max-w-48">{file.name}</span>
        <span className="font-mono text-muted">({formatBytes(bytes.length)})</span>

        <div className="flex items-center gap-1">
          <input
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && jumpTo()}
            placeholder="0x0 or dec"
            className="h-8 w-24 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
          <Button size="sm" onClick={jumpTo}>
            Jump
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runSearch()}
            placeholder="ASCII or hex (e.g. 50 4B)"
            className="h-8 w-44 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
          <Button size="sm" onClick={runSearch}>
            <Search className="size-3.5" />
          </Button>
          {searchMsg && <span className="font-mono text-muted">{searchMsg}</span>}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            size="sm"
            disabled={pageOffset === 0}
            onClick={() => setPageOffset((o) => Math.max(0, o - PAGE_BYTES))}
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="font-mono text-muted">
            0x{pageOffset.toString(16).padStart(6, '0')}–0x{Math.max(0, endOffset - 1).toString(16).padStart(6, '0')}
          </span>
          <Button
            size="sm"
            disabled={endOffset >= bytes.length}
            onClick={() => setPageOffset((o) => o + PAGE_BYTES)}
          >
            <ChevronRight className="size-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
            New
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
        <Card className="overflow-x-auto p-3 font-mono text-xs leading-6">
          {Array.from({ length: rowCount }, (_, r) => {
            const base = pageOffset + r * 16;
            const rowBytes = bytes.subarray(base, Math.min(base + 16, endOffset));
            return (
              <div key={base} className="flex items-center gap-4 whitespace-nowrap">
                <span className="text-muted select-none">{base.toString(16).padStart(8, '0')}</span>
                <div className="flex gap-1.5">
                  {Array.from({ length: 16 }, (_, c) => {
                    const idx = base + c;
                    if (c >= rowBytes.length) return <span key={c} className="w-5" />;
                    const b = rowBytes[c];
                    const sel = idx === selectedOffset;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedOffset(idx)}
                        className={cn(
                          'w-5 rounded text-center cursor-pointer',
                          sel ? 'bg-accent text-accent-fg font-bold' : 'hover:bg-surface-2 text-fg',
                          c === 7 && 'mr-1.5'
                        )}
                      >
                        {b.toString(16).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
                <div className="border-l border-border pl-3 text-muted">
                  {Array.from(rowBytes).map((b, c) => {
                    const idx = base + c;
                    const ch = b >= 32 && b <= 126 ? String.fromCharCode(b) : '.';
                    return (
                      <span
                        key={c}
                        onClick={() => setSelectedOffset(idx)}
                        className={cn(
                          'cursor-pointer',
                          idx === selectedOffset && 'bg-accent text-accent-fg font-bold'
                        )}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card>

        {inspector && (
          <Card className="p-3.5 space-y-2 text-xs self-start">
            <h2 className="font-semibold uppercase tracking-wider text-muted">Byte Inspector</h2>
            {[
              ['Offset', inspector.offsetHex],
              ['Binary', inspector.bin],
              ['Uint8 / Int8', `${inspector.uint8} / ${inspector.int8}`],
              ['Uint16 LE', inspector.uint16LE ?? '—'],
              ['Uint16 BE', inspector.uint16BE ?? '—'],
              ['Uint32 LE', inspector.uint32LE ?? '—'],
              ['Uint32 BE', inspector.uint32BE ?? '—'],
              [
                'Float32 LE',
                inspector.float32LE !== null ? Number(inspector.float32LE.toPrecision(6)) : '—',
              ],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between gap-2 border-b border-border/60 pb-1">
                <span className="text-muted">{k}</span>
                <span className="font-mono font-medium text-fg">{String(v)}</span>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
