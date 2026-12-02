import { Grid2x2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-split',
  name: 'Image Grid Splitter',
  description: 'Slice an image into an R × C grid of equal tiles and export all tiles as a ZIP.',
  category: 'images',
  icon: Grid2x2,
  accepts: ['image'],
  keywords: ['split image', 'slice', 'grid', 'tiles', 'cut image', 'instagram grid'],
  load: () => import('./index'),
};

export default meta;
