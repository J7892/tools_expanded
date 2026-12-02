import { RefreshCw } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-convert',
  name: 'Image Converter',
  description: 'Batch convert images between PNG, JPEG, WebP, and AVIF locally.',
  category: 'images',
  icon: RefreshCw,
  accepts: ['image', 'svg'],
  multiple: true,
  keywords: ['convert', 'png', 'jpg', 'jpeg', 'webp', 'avif', 'svg', 'batch', 'format'],
  presets: [
    { id: 'jpg-to-png', name: 'JPG to PNG', values: { format: 'image/png' }, keywords: ['jpeg'] },
    { id: 'png-to-jpg', name: 'PNG to JPG', values: { format: 'image/jpeg' }, keywords: ['jpeg'] },
    { id: 'to-webp', name: 'Convert to WebP', values: { format: 'image/webp' }, keywords: ['jpg to webp', 'png to webp'] },
    { id: 'to-avif', name: 'Convert to AVIF', values: { format: 'image/avif' }, keywords: ['avif'] },
  ],
  load: () => import('./index'),
};

export default meta;
