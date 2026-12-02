import { Layers2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'batch-images',
  name: 'Batch Image Pipeline',
  description: 'Resize, rotate, flip, compress, and convert dozens of images in one pass and export as ZIP.',
  category: 'files',
  icon: Layers2,
  accepts: ['image'],
  multiple: true,
  keywords: ['batch resize', 'batch compress', 'batch convert', 'batch rotate', 'bulk images', 'zip'],
  presets: [
    { id: 'batch-resize', name: 'Batch Resize Images', values: { maxWidth: 1600 } },
    { id: 'batch-compress', name: 'Batch Compress to WebP', values: { format: 'image/webp', quality: 0.8 } },
  ],
  load: () => import('./index'),
};

export default meta;
