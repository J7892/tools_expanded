import { Images } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'images-to-pdf',
  name: 'Images to PDF',
  description: 'Combine PNG, JPEG, or WebP images into a single clean PDF document.',
  category: 'pdf',
  icon: Images,
  accepts: ['image'],
  multiple: true,
  keywords: ['images to pdf', 'jpg to pdf', 'png to pdf', 'photos to pdf', 'combine images'],
  load: () => import('./index'),
};

export default meta;
