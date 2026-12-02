import { AudioWaveform } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'audio-inspector',
  name: 'Audio Inspector & Waveform PNG',
  description: 'Inspect sample rate, duration, channels, peak/RMS loudness, and export crisp waveform PNGs.',
  category: 'media',
  icon: AudioWaveform,
  accepts: ['audio'],
  keywords: ['audio inspector', 'waveform', 'waveform png', 'sample rate', 'audio metadata', 'loudness'],
  presets: [
    { id: 'audio-waveform', name: 'Waveform Image Generator', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
