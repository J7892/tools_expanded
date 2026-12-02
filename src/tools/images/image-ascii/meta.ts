import { Terminal } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-ascii',
  name: 'Image to ASCII Art',
  description: 'Convert any image into crisp plain ASCII or Unicode block art with adjustable width and inversion.',
  category: 'images',
  icon: Terminal,
  accepts: ['image'],
  keywords: ['ascii art', 'image to ascii', 'text art', 'unicode blocks'],
  load: () => import('./index'),
};

export default meta;
