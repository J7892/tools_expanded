import { Paintbrush } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'photo-editor',
  name: 'Photo Editor',
  description: 'Crop, rotate, flip, adjust brightness/contrast/saturation/hue, draw, and add text locally.',
  category: 'images',
  icon: Paintbrush,
  accepts: ['image'],
  keywords: ['photo editor', 'crop', 'rotate', 'brightness', 'contrast', 'saturation', 'annotate', 'draw', 'filters'],
  presets: [
    { id: 'image-crop', name: 'Crop Image', values: { tab: 'crop' } },
    { id: 'image-rotate', name: 'Rotate & Flip Image', values: { tab: 'crop' } },
    { id: 'image-filters', name: 'Adjust Photo Colors', values: { tab: 'adjust' } },
  ],
  load: () => import('./index'),
};

export default meta;
