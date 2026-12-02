import { Layers } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-merge',
  name: 'Merge PDF',
  description: 'Combine multiple PDF documents in any order completely locally.',
  category: 'pdf',
  icon: Layers,
  accepts: ['pdf'],
  multiple: true,
  keywords: ['merge', 'combine', 'join', 'concat', 'pdf'],
  load: () => import('./index'),
};

export default meta;
