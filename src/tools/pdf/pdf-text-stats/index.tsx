import { useEffect, useMemo, useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { extractPdfPagesText } from '@/lib/pdf-advanced';
import { analyzeText } from '@/lib/text-engines';
import { Button, Card, FileDropzone, StatCard } from '@/components/ui/primitives';

export default function PdfTextStatsTool({ initialFiles }: ToolProps) {
  const [file, setFile] = useState<File | null>(initialFiles?.[0] ?? null);
  const [pages, setPages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) {
      setPages([]);
      return;
    }
    setBusy(true);
    void file
      .arrayBuffer()
      .then((ab) => extractPdfPagesText(new Uint8Array(ab)))
      .then(setPages)
      .finally(() => setBusy(false));
  }, [file]);

  const totalStats = useMemo(() => analyzeText(pages.join('\n\n')), [pages]);
  const perPage = useMemo(() => pages.map((t, idx) => ({ page: idx + 1, stats: analyzeText(t) })), [pages]);

  if (!file) {
    return (
      <FileDropzone
        accept="application/pdf,.pdf"
        onFiles={(f) => setFile(f[0])}
        label="Drop a PDF to count words, characters, and reading time"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-fg">
          {file.name} {busy ? '(analyzing…)' : ''}
        </span>
        <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
          Open another PDF
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total Words" value={totalStats.words.toLocaleString()} sub={`${totalStats.uniqueWords} unique`} />
        <StatCard label="Characters" value={totalStats.characters.toLocaleString()} />
        <StatCard label="Pages" value={pages.length} sub={`${totalStats.sentences} sentences`} />
        <StatCard
          label="Reading Time"
          value={`${Math.max(1, Math.ceil(totalStats.readingTimeSec / 60))} min`}
          sub={`~${Math.round(totalStats.words / Math.max(1, pages.length))} words/page`}
        />
      </div>

      <Card className="max-h-96 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 border-b border-border bg-surface-2 text-muted">
            <tr>
              <th className="px-4 py-2">Page</th>
              <th className="px-4 py-2 text-right">Words</th>
              <th className="px-4 py-2 text-right">Characters</th>
              <th className="px-4 py-2 text-right">Sentences</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono">
            {perPage.map((row) => (
              <tr key={row.page}>
                <td className="px-4 py-1.5 font-semibold text-fg">Page {row.page}</td>
                <td className="px-4 py-1.5 text-right">{row.stats.words.toLocaleString()}</td>
                <td className="px-4 py-1.5 text-right">{row.stats.characters.toLocaleString()}</td>
                <td className="px-4 py-1.5 text-right">{row.stats.sentences.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
