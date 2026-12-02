import { useState } from 'react';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const PAIRINGS = [
  {
    id: 'editorial',
    name: 'Editorial Classic',
    heading: 'Georgia, "Times New Roman", serif',
    body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    note: 'Warm literary authority paired with clean neutral UI copy.',
  },
  {
    id: 'modern-swiss',
    name: 'Modern Swiss',
    heading: 'system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
    body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    note: 'Tight display tracking (-0.03em) over high-legibility body text.',
  },
  {
    id: 'technical',
    name: 'Technical Docs',
    heading: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
    body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    note: 'Crisp engineering aesthetic with zero web-font download latency.',
  },
  {
    id: 'bookish',
    name: 'Long-Form Essay',
    heading: 'Palatino, "Palatino Linotype", Georgia, serif',
    body: 'Charter, "Bitstream Charter", Georgia, serif',
    note: 'Comfortable dual-serif reading rhythm for long articles.',
  },
];

export default function FontPairingTool() {
  const [selected, setSelected] = useState(PAIRINGS[0]);
  const [headline, setHeadline] = useState('Zero-Latency Typography Without External CDNs');
  const [bodyCopy, setBodyCopy] = useState(
    'Modern operating systems ship high-craft typefaces out of the box. Pairing native serif, sans-serif, and monospace stacks eliminates font-loading layout shift and prevents third-party CDN tracking.'
  );

  const cssSnippet = `h1, h2, h3 {\n  font-family: ${selected.heading};\n}\n\nbody {\n  font-family: ${selected.body};\n}`;

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-2 p-3.5">
        {PAIRINGS.map((p) => (
          <Button
            key={p.id}
            size="sm"
            variant={selected.id === p.id ? 'primary' : 'secondary'}
            onClick={() => setSelected(p)}
          >
            {p.name}
          </Button>
        ))}
        <CopyButton text={cssSnippet} label="Copy CSS" className="ml-auto" />
      </Card>

      <Card className="p-8 space-y-4">
        <div className="text-xs text-muted">{selected.note}</div>
        <input
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          style={{ fontFamily: selected.heading }}
          className="w-full bg-transparent text-3xl font-bold tracking-tight text-fg focus:outline-none sm:text-4xl"
        />
        <textarea
          value={bodyCopy}
          onChange={(e) => setBodyCopy(e.target.value)}
          rows={4}
          style={{ fontFamily: selected.body }}
          className="w-full resize-none bg-transparent text-base leading-relaxed text-muted focus:outline-none"
        />
      </Card>

      <Card className="p-4">
        <pre className="font-mono text-xs text-fg whitespace-pre-wrap">{cssSnippet}</pre>
      </Card>
    </div>
  );
}
