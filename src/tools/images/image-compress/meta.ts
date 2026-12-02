import { ImageDown } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-compress',
  name: 'Image Compressor',
  description: 'Shrink image file size with live quality preview and optional max-width scaling.',
  category: 'images',
  icon: ImageDown,
  accepts: ['image'],
  keywords: ['compress', 'optimize', 'shrink', 'reduce size', 'quality', 'webp', 'jpeg'],
  presets: [
    { id: 'web-optimized', name: 'Web Optimized (WebP 80%)', values: { format: 'image/webp', quality: 0.8 } },
    { id: 'small-jpeg', name: 'Compact JPEG (72%)', values: { format: 'image/jpeg', quality: 0.72 } },
  ],
  load: () => import('./index'),
};

export default meta;
