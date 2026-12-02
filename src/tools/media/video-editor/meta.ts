import { Film } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'video-editor',
  name: 'Video Trim, Crop, Rotate & Compress',
  description: 'Trim, crop aspect ratio, rotate, mute, speed up, or compress local video via browser MediaRecorder.',
  category: 'media',
  icon: Film,
  accepts: ['video'],
  keywords: ['trim video', 'crop video', 'compress video', 'mute video', 'rotate video', 'video speed', 'webm'],
  presets: [
    { id: 'video-trim', name: 'Trim Video', values: {} },
    { id: 'mute-video', name: 'Mute Video', values: { mute: true } },
    { id: 'video-compress', name: 'Compress Video', values: { maxWidth: 960, bitrateKbps: 1500 } },
    { id: 'video-rotate', name: 'Rotate Video', values: { rotate: 90 } },
  ],
  load: () => import('./index'),
};

export default meta;
