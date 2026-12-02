import { Crop } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-transform',
  name: 'Rotate, Flip, Corners & Frame',
  description: 'Rotate, flip, center-crop to aspect ratio, round corners, or add a border — single or batch ZIP.',
  category: 'images',
  icon: Crop,
  accepts: ['image'],
  multiple: true,
  keywords: ['flip', 'rotate', 'rounded corners', 'border', 'frame', 'aspect crop', 'batch transform'],
  presets: [
    { id: 'image-flip', name: 'Flip Image', values: { flipH: true } },
    { id: 'rounded-corners', name: 'Round Image Corners', values: { radiusPct: 12 } },
    { id: 'image-border', name: 'Add Solid Border', values: { borderPx: 24 } },
  ],
  load: () => import('./index'),
};

export default meta;
