import { Columns2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-combine',
  name: 'Image Combiner & Stitcher',
  description: 'Join multiple images side by side or stacked vertically with optional gap and sizing.',
  category: 'images',
  icon: Columns2,
  accepts: ['image'],
  multiple: true,
  keywords: ['combine', 'stitch', 'merge images', 'join', 'side by side', 'vertical stack', 'collage'],
  presets: [
    { id: 'stitch-vertical', name: 'Stitch Vertically', values: { direction: 'vertical' } },
    { id: 'stitch-horizontal', name: 'Stitch Side by Side', values: { direction: 'horizontal' } },
  ],
  load: () => import('./index'),
};

export default meta;
