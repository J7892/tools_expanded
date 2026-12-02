import { Video } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'recorder',
  name: 'Screen, Webcam & Voice Recorder',
  description: 'Record your screen, webcam video, microphone audio, or webcam snapshots locally with zero uploads.',
  category: 'media',
  icon: Video,
  keywords: ['screen recorder', 'webcam recorder', 'voice recorder', 'microphone', 'record screen'],
  presets: [
    { id: 'screen-recorder', name: 'Screen Recorder', values: { mode: 'screen' } },
    { id: 'webcam-recorder', name: 'Webcam Video Recorder', values: { mode: 'webcam' } },
    { id: 'voice-recorder', name: 'Voice / Mic Recorder', values: { mode: 'voice' } },
  ],
  load: () => import('./index'),
};

export default meta;
