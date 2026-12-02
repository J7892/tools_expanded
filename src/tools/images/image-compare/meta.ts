import { Columns3 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-compare',
  name: 'Image Compare & Pixel Diff',
  description: 'Compare two images with an interactive split slider, side-by-side view, or pixel difference map.',
  category: 'images',
  icon: Columns3,
  accepts: ['image'],
  multiple: true,
  keywords: ['compare images', 'before after', 'slider', 'image diff', 'pixel difference'],
  load: () => import('./index'),
};

export default meta;
