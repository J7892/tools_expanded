import { Film } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'gif-maker',
  name: 'Animated GIF Maker',
  description: 'Encode a sequence of images into a looping animated GIF89a completely in-browser.',
  category: 'images',
  icon: Film,
  accepts: ['image'],
  multiple: true,
  keywords: ['gif', 'animated gif', 'gif maker', 'frames to gif', 'slideshow'],
  load: () => import('./index'),
};

export default meta;
