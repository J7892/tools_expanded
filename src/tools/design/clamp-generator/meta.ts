import { MoveHorizontal } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'clamp-generator',
  name: 'CSS Fluid clamp() Calculator',
  description: 'Calculate responsive CSS clamp() values that scale smoothly between min and max viewport widths.',
  category: 'design',
  icon: MoveHorizontal,
  keywords: ['clamp', 'fluid typography', 'responsive css', 'vw', 'rem', 'fluid spacing'],
  load: () => import('./index'),
};

export default meta;
