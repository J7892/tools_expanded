#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const arg = process.argv[2];
if (!arg || !arg.includes('/')) {
  console.error('Usage: npm run new-tool <category>/<tool-id>');
  console.error('Example: npm run new-tool custom/my-converter');
  process.exit(1);
}

const [category, rawId] = arg.split('/');
const id = rawId.toLowerCase().replace(/[^a-z0-9-]/g, '-');
const validCategories = [
  'images',
  'pdf',
  'data',
  'text',
  'files',
  'design',
  'media',
  'utilities',
  'custom',
];

if (!validCategories.includes(category)) {
  console.error(`Invalid category "${category}". Allowed: ${validCategories.join(', ')}`);
  process.exit(1);
}

const title = id
  .split('-')
  .map((w) => w[0].toUpperCase() + w.slice(1))
  .join(' ');
const componentName = id
  .split('-')
  .map((w) => w[0].toUpperCase() + w.slice(1))
  .join('') + 'Tool';

const dir = path.resolve(process.cwd(), 'src', 'tools', category, id);
if (fs.existsSync(dir)) {
  console.error(`Directory already exists: ${dir}`);
  process.exit(1);
}

fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(
  path.join(dir, 'meta.ts'),
  `import { Wrench } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: '${id}',
  name: '${title}',
  description: 'Describe what ${title} does locally in the browser.',
  category: '${category}',
  icon: Wrench,
  keywords: ['${id}', '${category}'],
  load: () => import('./index'),
};

export default meta;
`
);

fs.writeFileSync(
  path.join(dir, 'index.tsx'),
  `import { useState } from 'react';
import type { ToolProps } from '@/registry/types';
import { Card, CopyButton } from '@/components/ui/primitives';

export default function ${componentName}(_props: ToolProps) {
  const [input, setInput] = useState('');

  return (
    <Card className="p-4 space-y-3">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter input for ${title}…"
        rows={6}
        className="w-full rounded-lg border border-border bg-bg p-3 font-mono text-xs text-fg"
      />
      <div className="flex justify-end">
        <CopyButton text={input} />
      </div>
    </Card>
  );
}
`
);

console.log(`Created tool plugin at src/tools/${category}/${id}/`);
console.log('It is auto-discovered by the registry — restart/reload Vite to see it.');
