import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { ToolProps } from '@/registry/types';
import { downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const SAMPLE_MD = `# LocalKit Markdown

Write **Markdown** privately in your browser — rendered via \`marked\` and sanitized with \`DOMPurify\`.

- Remote image URLs are blocked by CSP (\`img-src 'self' blob: data:\`)
- Export to \`.md\` or standalone \`.html\`

| Feature | Status |
| --- | --- |
| Offline preview | Ready |
| Telemetry | None |

> "Everything stays on your device."
`;

export default function MarkdownEditorTool({ initialFiles, initialPreset }: ToolProps) {
  const [md, setMd] = useState(SAMPLE_MD);
  const [layout, setLayout] = useState<'split' | 'edit' | 'preview'>(
    (initialPreset?.layout as 'split' | 'edit' | 'preview') ?? 'split'
  );

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void f.text().then(setMd);
  }, [initialFiles]);

  const safeHtml = useMemo(() => {
    const raw = marked.parse(md, { async: false, gfm: true, breaks: false }) as string;
    return DOMPurify.sanitize(raw, {
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
      ALLOW_UNKNOWN_PROTOCOLS: false,
    });
  }, [md]);

  const exportHtml = () => {
    const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Document</title>
<style>body{font-family:system-ui,sans-serif;max-width:740px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#0f172a}pre,code{font-family:ui-monospace,monospace;background:#f1f5f9;border-radius:4px}code{padding:2px 5px}pre{padding:12px;overflow:auto}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left}blockquote{border-left:3px solid #cbd5e1;margin:0;padding-left:1rem;color:#475569}</style>
</head>
<body>${safeHtml}</body>
</html>`;
    downloadText(doc, 'document.html', 'text/html;charset=utf-8');
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3">
        {(['split', 'edit', 'preview'] as const).map((mode) => (
          <Button
            key={mode}
            size="sm"
            variant={layout === mode ? 'primary' : 'secondary'}
            onClick={() => setLayout(mode)}
            className="capitalize"
          >
            {mode}
          </Button>
        ))}

        <div className="ml-auto flex flex-wrap gap-2">
          <CopyButton text={md} label="Copy MD" />
          <CopyButton text={safeHtml} label="Copy HTML" />
          <Button size="sm" onClick={() => downloadText(md, 'document.md', 'text/markdown')}>
            <Download className="size-3.5" />
            .md
          </Button>
          <Button size="sm" variant="primary" onClick={exportHtml}>
            <Download className="size-3.5" />
            .html
          </Button>
        </div>
      </Card>

      <div className={layout === 'split' ? 'grid gap-4 lg:grid-cols-2' : ''}>
        {layout !== 'preview' && (
          <Card className="flex flex-col overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              Markdown Source
            </div>
            <textarea
              value={md}
              onChange={(e) => setMd(e.target.value)}
              spellCheck={false}
              className="min-h-[460px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-fg focus:outline-none"
            />
          </Card>
        )}

        {layout !== 'edit' && (
          <Card className="flex flex-col overflow-hidden">
            <div className="border-b border-border px-3.5 py-2 text-xs font-medium text-muted">
              Sanitized Preview
            </div>
            <article
              className="min-h-[460px] space-y-3 overflow-auto p-5 text-sm leading-relaxed text-fg [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:rounded [&_code]:bg-surface-2 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-surface-2 [&_pre]:p-3 [&_blockquote]:border-l-2 [&_blockquote]:border-border-strong [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-surface-2/60 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-1.5 [&_a]:text-accent [&_a]:underline"
              dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
          </Card>
        )}
      </div>
    </div>
  );
}
