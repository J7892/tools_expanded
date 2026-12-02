import { Repeat } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'text-repeats',
  name: 'Word & N-Gram Frequency',
  description: 'Analyze word, 2-gram, 3-gram, and duplicate-line frequencies with stop-word filtering.',
  category: 'text',
  icon: Repeat,
  accepts: ['text', 'markdown'],
  keywords: ['frequency', 'ngram', 'word frequency', 'repeated words', 'duplicate lines', 'density'],
  load: () => import('./index'),
};

export default meta;
