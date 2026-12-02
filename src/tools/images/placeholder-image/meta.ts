import { ImagePlus } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'placeholder-image',
  name: 'Placeholder Image Generator',
  description: 'Generate custom-sized placeholder images as PNG, JPEG, WebP, or crisp standalone SVG.',
  category: 'images',
  icon: ImagePlus,
  keywords: ['placeholder', 'dummy image', 'mockup image', 'wireframe', 'svg placeholder'],
  load: () => import('./index'),
};

export default meta;
