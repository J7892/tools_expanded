import { Clapperboard } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'video-to-gif',
  name: 'Video to Animated GIF',
  description: 'Convert a short video clip range into a looping animated GIF89a completely locally.',
  category: 'media',
  icon: Clapperboard,
  accepts: ['video'],
  keywords: ['video to gif', 'mp4 to gif', 'webm to gif', 'clip to gif'],
  load: () => import('./index'),
};

export default meta;
