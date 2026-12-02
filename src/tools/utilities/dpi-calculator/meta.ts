import { Monitor } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'dpi-calculator',
  name: 'DPI / PPI & Print Size Calculator',
  description: 'Convert pixels to physical print dimensions (inches/cm/mm) at any DPI and compute screen PPI from diagonal size.',
  category: 'utilities',
  icon: Monitor,
  keywords: ['dpi', 'ppi', 'pixels to inches', 'print size', 'screen density', 'retina', 'dot pitch'],
  load: () => import('./index'),
};

export default meta;
