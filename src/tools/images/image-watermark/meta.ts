import { Stamp } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-watermark',
  name: 'Image Watermark',
  description: 'Stamp customizable corner, center, or tiled diagonal text watermarks onto one or many images.',
  category: 'images',
  icon: Stamp,
  accepts: ['image'],
  multiple: true,
  keywords: ['watermark', 'copyright', 'stamp', 'tiled watermark', 'brand'],
  load: () => import('./index'),
};

export default meta;
