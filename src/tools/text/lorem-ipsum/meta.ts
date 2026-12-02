import { AlignLeft } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'lorem-ipsum',
  name: 'Lorem Ipsum Generator',
  description: 'Generate placeholder paragraphs, sentences, words, or HTML markup locally.',
  category: 'text',
  icon: AlignLeft,
  keywords: ['lorem', 'ipsum', 'placeholder', 'dummy text', 'paragraphs', 'filler'],
  load: () => import('./index'),
};

export default meta;
