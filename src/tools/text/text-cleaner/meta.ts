import { Eraser } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'text-cleaner',
  name: 'Text Cleaner & Line Tools',
  description: 'Deduplicate, sort, reverse, trim, strip HTML/accents, and extract emails, URLs, or numbers.',
  category: 'text',
  icon: Eraser,
  accepts: ['text', 'markdown'],
  keywords: [
    'clean',
    'dedupe',
    'remove duplicates',
    'sort lines',
    'reverse lines',
    'remove empty lines',
    'strip html',
    'extract urls',
    'extract emails',
  ],
  presets: [
    { id: 'remove-duplicate-lines', name: 'Remove Duplicate Lines', values: { op: 'remove-duplicates' } },
    { id: 'sort-lines', name: 'Sort Lines A→Z', values: { op: 'sort-asc' } },
    { id: 'remove-empty-lines', name: 'Remove Empty Lines', values: { op: 'remove-empty' } },
    { id: 'extract-urls', name: 'Extract URLs', values: { op: 'extract-urls' } },
    { id: 'extract-emails', name: 'Extract Emails', values: { op: 'extract-emails' } },
    { id: 'strip-html', name: 'Strip HTML Tags', values: { op: 'strip-html' } },
  ],
  load: () => import('./index'),
};

export default meta;
