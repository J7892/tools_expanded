import { BookType } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'font-pairing',
  name: 'System Font Pairing Studio',
  description: 'Preview zero-network system & editorial typography pairings with editable layout and CSS export.',
  category: 'design',
  icon: BookType,
  keywords: ['font pairing', 'typography', 'system font stack', 'editorial', 'css fonts'],
  load: () => import('./index'),
};

export default meta;
