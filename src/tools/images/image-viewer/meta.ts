import { Eye } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-viewer',
  name: 'Image Gallery & Loupe Viewer',
  description: 'Inspect local images with zoom, rotation, alpha checkerboard toggle, and arrow-key navigation.',
  category: 'images',
  icon: Eye,
  accepts: ['image', 'svg'],
  multiple: true,
  keywords: ['image viewer', 'gallery', 'zoom', 'inspect image', 'slideshow'],
  load: () => import('./index'),
};

export default meta;
