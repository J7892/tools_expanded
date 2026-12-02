import { Layers } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'css-shadow',
  name: 'CSS Box & Text Shadow Studio',
  description: 'Craft smooth layered CSS box-shadow and text-shadow rules with live visual preview.',
  category: 'design',
  icon: Layers,
  keywords: ['box shadow', 'text shadow', 'drop shadow', 'css shadow', 'elevation'],
  presets: [
    { id: 'text-shadow-generator', name: 'CSS Text Shadow', values: { target: 'text' } },
  ],
  load: () => import('./index'),
};

export default meta;
