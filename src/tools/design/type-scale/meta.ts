import { ALargeSmall } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'type-scale',
  name: 'Modular Type Scale Generator',
  description: 'Preview harmonic typography scales (Minor Third, Major Third, Golden Ratio) and export CSS vars.',
  category: 'design',
  icon: ALargeSmall,
  keywords: ['type scale', 'typography', 'modular scale', 'font sizes', 'css variables'],
  load: () => import('./index'),
};

export default meta;
