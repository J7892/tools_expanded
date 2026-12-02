import { Scissors } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'audio-trimmer',
  name: 'Audio Trimmer, Volume & Extract',
  description: 'Trim audio (or extract audio from video), adjust volume and fades, and export lossless WAV.',
  category: 'media',
  icon: Scissors,
  accepts: ['audio', 'video'],
  keywords: ['trim audio', 'cut audio', 'extract audio', 'audio volume', 'audio fade', 'wav'],
  presets: [
    { id: 'extract-audio', name: 'Extract Audio from Video', values: {} },
    { id: 'audio-volume', name: 'Boost / Lower Volume', values: { gainPct: 150 } },
    { id: 'audio-fade', name: 'Add Smooth Fades', values: { fadeIn: 1.5, fadeOut: 2 } },
  ],
  load: () => import('./index'),
};

export default meta;
