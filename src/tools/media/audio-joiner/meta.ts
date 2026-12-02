import { ListPlus } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'audio-joiner',
  name: 'Audio Joiner & Merger',
  description: 'Merge multiple audio clips into one seamless WAV with customizable silence gaps or crossfades.',
  category: 'media',
  icon: ListPlus,
  accepts: ['audio'],
  multiple: true,
  keywords: ['merge audio', 'join audio', 'combine audio', 'crossfade', 'concatenate audio'],
  load: () => import('./index'),
};

export default meta;
