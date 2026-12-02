import { FileImage } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-to-images',
  name: 'PDF to Images',
  description: 'Render PDF pages to PNG, JPEG, or WebP images at custom DPI/resolution.',
  category: 'pdf',
  icon: FileImage,
  accepts: ['pdf'],
  keywords: ['pdf to png', 'pdf to jpg', 'pdf to webp', 'render', 'rasterize', 'pages to images'],
  presets: [
    { id: 'pdf-to-png', name: 'PDF to PNG', values: { format: 'image/png' } },
    { id: 'pdf-to-jpg', name: 'PDF to JPG', values: { format: 'image/jpeg' } },
    { id: 'pdf-to-webp', name: 'PDF to WebP', values: { format: 'image/webp' } },
  ],
  load: () => import('./index'),
};

export default meta;
