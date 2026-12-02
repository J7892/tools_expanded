import { Ruler } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'spacing-calculator',
  name: 'Spacing Scale & Grid Calculator',
  description: 'Generate 4px/8px design system spacing scales with visual rulers and CSS custom properties.',
  category: 'design',
  icon: Ruler,
  keywords: ['spacing', '4px grid', '8px grid', 'design tokens', 'rem', 'layout scale'],
  load: () => import('./index'),
};

export default meta;
