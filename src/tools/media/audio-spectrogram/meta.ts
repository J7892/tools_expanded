import { Activity } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'audio-spectrogram',
  name: 'Audio Spectrogram & Pitch',
  description: 'Visualize audio frequencies over time using local Radix-2 FFT and detect dominant pitch.',
  category: 'media',
  icon: Activity,
  accepts: ['audio'],
  keywords: ['spectrogram', 'fft', 'frequency', 'pitch detector', 'spectrum'],
  load: () => import('./index'),
};

export default meta;
