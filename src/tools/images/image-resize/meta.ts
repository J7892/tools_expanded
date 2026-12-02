import { Scaling } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-resize',
  name: 'Image Resizer',
  description: 'Resize images by exact pixels or percentage with aspect-ratio lock.',
  category: 'images',
  icon: Scaling,
  accepts: ['image'],
  keywords: ['resize', 'scale', 'dimensions', 'width', 'height', 'aspect ratio'],
  load: () => import('./index'),
};

export default meta;
