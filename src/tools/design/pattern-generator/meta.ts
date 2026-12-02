import { Grid3x3 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pattern-generator',
  name: 'SVG & CSS Pattern Generator',
  description: 'Create seamless dot, grid, stripe, checker, and diamond SVG/CSS background patterns.',
  category: 'design',
  icon: Grid3x3,
  keywords: ['svg pattern', 'css pattern', 'polka dots', 'grid background', 'stripes', 'tile'],
  load: () => import('./index'),
};

export default meta;
