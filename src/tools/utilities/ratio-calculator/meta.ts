import { Scale } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'ratio-calculator',
  name: 'Ratio Calculator',
  description: 'Simplify A:B ratios using GCD and solve proportional equations (A : B = C : X).',
  category: 'utilities',
  icon: Scale,
  keywords: ['ratio', 'proportion', 'gcd', 'simplify ratio', 'scale', 'cross multiply'],
  load: () => import('./index'),
};

export default meta;
