import { BarChart2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-text-stats',
  name: 'PDF Word Count & Reading Stats',
  description: 'Count total and per-page words, characters, sentences, and reading time in a PDF.',
  category: 'pdf',
  icon: BarChart2,
  accepts: ['pdf'],
  keywords: ['pdf word count', 'pdf reading time', 'pdf text stats', 'pdf characters'],
  load: () => import('./index'),
};

export default meta;
