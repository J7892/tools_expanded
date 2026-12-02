import { Film } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'gif-frames',
  name: 'GIF Frame Extractor',
  description: 'Split an animated GIF into individual PNG frames locally using WebCodecs ImageDecoder.',
  category: 'media',
  icon: Film,
  accepts: ['image'],
  keywords: ['gif frames', 'split gif', 'extract gif', 'gif to png'],
  load: () => import('./index'),
};

export default meta;
