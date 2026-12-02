import { Scissors } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-split',
  name: 'Split & Extract PDF',
  description: 'Extract custom page ranges, split every page into separate PDFs, or pull odd/even pages.',
  category: 'pdf',
  icon: Scissors,
  accepts: ['pdf'],
  keywords: ['split', 'extract', 'pages', 'range', 'odd', 'even', 'burst', 'pdf'],
  presets: [
    { id: 'pdf-extract', name: 'Extract Pages', values: { mode: 'ranges' } },
    { id: 'pdf-burst', name: 'Split Every Page (ZIP)', values: { mode: 'every' } },
    { id: 'pdf-odd-even', name: 'Extract Odd / Even Pages', values: { mode: 'odd-even' } },
  ],
  load: () => import('./index'),
};

export default meta;
