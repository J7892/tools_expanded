import { Camera } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'video-frames',
  name: 'Video Frame Extractor & Inspector',
  description: 'Inspect video duration/resolution, capture single frames as PNG, or extract an interval ZIP.',
  category: 'media',
  icon: Camera,
  accepts: ['video'],
  keywords: ['video frames', 'video inspector', 'video thumbnails', 'extract frame', 'screenshot video'],
  presets: [
    { id: 'video-inspector', name: 'Video Metadata Inspector', values: {} },
    { id: 'video-thumbnails', name: 'Extract Thumbnail Set', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
