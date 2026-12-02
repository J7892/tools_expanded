import { Blend } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'gradient-generator',
  name: 'CSS Gradient Studio',
  description: 'Build linear, radial, and conic CSS gradients with multi-stop controls and PNG export.',
  category: 'design',
  icon: Blend,
  keywords: ['gradient', 'linear gradient', 'radial gradient', 'conic gradient', 'css background'],
  load: () => import('./index'),
};

export default meta;
