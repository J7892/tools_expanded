import { Maximize2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'aspect-ratio',
  name: 'Aspect Ratio Calculator',
  description: 'Calculate simplified aspect ratios and scale width/height proportionally with common video and social presets.',
  category: 'utilities',
  icon: Maximize2,
  keywords: ['aspect ratio', '16:9', '4:3', '9:16', '21:9', 'resolution', 'dimensions', 'video'],
  load: () => import('./index'),
};

export default meta;
