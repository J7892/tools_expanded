import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

const LATIN_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'reprehenderit', 'voluptate', 'velit',
  'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat',
  'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'integer', 'feugiat', 'scelerisque',
  'varius', 'morbi', 'nunc', 'faucibus', 'vitae', 'aliquet', 'nec', 'ullamcorper',
];

function makeSentence(seed: number, wordCount: number): string {
  const words: string[] = [];
  let s = seed;
  for (let i = 0; i < wordCount; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    words.push(LATIN_WORDS[s % LATIN_WORDS.length]);
  }
  words[0] = words[0][0].toUpperCase() + words[0].slice(1);
  return `${words.join(' ')}.`;
}

export default function LoremIpsumTool() {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [asHtml, setAsHtml] = useState(false);
  const [seed, setSeed] = useState(42);

  const output = useMemo(() => {
    if (unit === 'words') {
      const words: string[] = [];
      let s = seed;
      for (let i = 0; i < count; i++) {
        s = (s * 1664525 + 1013904223) >>> 0;
        words.push(LATIN_WORDS[s % LATIN_WORDS.length]);
      }
      const text = words.join(' ');
      return asHtml ? `<p>${text}</p>` : text;
    }
    if (unit === 'sentences') {
      const sents = Array.from({ length: count }, (_, i) =>
        makeSentence(seed + i * 97, 9 + ((seed + i) % 8))
      );
      return asHtml ? `<p>${sents.join(' ')}</p>` : sents.join(' ');
    }
    const paras = Array.from({ length: count }, (_, p) =>
      Array.from({ length: 4 + (p % 2) }, (_, i) =>
        makeSentence(seed + p * 311 + i * 53, 9 + ((p + i) % 7))
      ).join(' ')
    );
    return asHtml ? paras.map((p) => `<p>${p}</p>`).join('\n\n') : paras.join('\n\n');
  }, [unit, count, asHtml, seed]);

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3.5 text-xs">
        {(['paragraphs', 'sentences', 'words'] as const).map((u) => (
          <Button
            key={u}
            size="sm"
            variant={unit === u ? 'primary' : 'secondary'}
            onClick={() => setUnit(u)}
            className="capitalize"
          >
            {u}
          </Button>
        ))}

        <label className="flex items-center gap-1.5">
          <span className="text-muted">Count:</span>
          <input
            type="number"
            min={1}
            max={200}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
            className="h-8 w-20 rounded border border-border bg-bg px-2 font-mono text-fg"
          />
        </label>

        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={asHtml} onChange={(e) => setAsHtml(e.target.checked)} className="accent-accent" />
          <span>Wrap in &lt;p&gt; tags</span>
        </label>

        <div className="ml-auto flex gap-2">
          <Button size="sm" onClick={() => setSeed((s) => s + 137)}>
            <RefreshCw className="size-3.5" />
            Regenerate
          </Button>
          <CopyButton text={output} />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <textarea
          readOnly
          value={output}
          rows={12}
          className="w-full resize-y bg-surface-2/20 p-4 text-sm leading-relaxed text-fg focus:outline-none"
        />
      </Card>
    </div>
  );
}
