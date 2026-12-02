import { BarChart3 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'text-analyzer',
  name: 'Word & Text Analyzer',
  description: 'Count words, characters, sentences, paragraphs, bytes, reading time, and top terms.',
  category: 'text',
  icon: BarChart3,
  accepts: ['text', 'markdown'],
  keywords: ['word counter', 'character counter', 'reading time', 'sentences', 'paragraphs', 'frequency'],
  presets: [
    { id: 'word-counter', name: 'Word Counter', values: {} },
    { id: 'character-counter', name: 'Character Counter', values: {} },
    { id: 'reading-time', name: 'Reading Time Estimator', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
