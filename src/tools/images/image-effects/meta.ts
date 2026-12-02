import { Wand2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-effects',
  name: 'Image Effects (21 Filters)',
  description: 'Apply grayscale, sepia, duotone, halftone, sketch, emboss, edges, posterize, glitch, and more.',
  category: 'images',
  icon: Wand2,
  accepts: ['image'],
  keywords: ['grayscale', 'sepia', 'invert', 'duotone', 'posterize', 'solarize', 'halftone', 'sketch', 'emboss', 'vignette', 'glitch', 'grain'],
  presets: [
    { id: 'grayscale-image', name: 'Grayscale', values: { effect: 'grayscale' } },
    { id: 'sepia-filter', name: 'Sepia', values: { effect: 'sepia' } },
    { id: 'invert-image', name: 'Invert Colors', values: { effect: 'invert' } },
    { id: 'duotone-generator', name: 'Duotone', values: { effect: 'duotone' } },
    { id: 'halftone-effect', name: 'Halftone Dots', values: { effect: 'halftone' } },
    { id: 'pencil-sketch', name: 'Pencil Sketch', values: { effect: 'sketch' } },
  ],
  load: () => import('./index'),
};

export default meta;
