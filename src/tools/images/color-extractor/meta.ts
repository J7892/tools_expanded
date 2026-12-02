import { Pipette } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'color-extractor',
  name: 'Image Color Palette Extractor',
  description: 'Extract dominant colors from any image with HEX, RGB, OKLCH, pixel share, and CSS export.',
  category: 'images',
  icon: Pipette,
  accepts: ['image'],
  keywords: ['color extractor', 'dominant colors', 'image palette', 'swatch', 'eyedropper'],
  presets: [
    { id: 'image-palette', name: 'Image Palette Generator', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
