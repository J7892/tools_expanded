import { Sliders } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'audio-tools',
  name: 'Audio DSP & WAV Converter',
  description: 'Change speed/pitch, peak-normalize, reverse, trim silence, downmix mono, and convert to 16/24-bit WAV.',
  category: 'media',
  icon: Sliders,
  accepts: ['audio', 'video'],
  keywords: ['audio speed', 'audio pitch', 'reverse audio', 'normalize audio', 'remove silence', 'wav converter'],
  presets: [
    { id: 'audio-speed', name: 'Change Audio Speed', values: { op: 'speed' } },
    { id: 'reverse-audio', name: 'Reverse Audio', values: { op: 'reverse' } },
    { id: 'normalize-audio', name: 'Normalize Peak Loudness', values: { op: 'normalize' } },
    { id: 'remove-silence', name: 'Trim Leading/Trailing Silence', values: { op: 'silence' } },
    { id: 'audio-converter', name: 'Convert to WAV (16/24-bit)', values: { op: 'wav' } },
  ],
  load: () => import('./index'),
};

export default meta;
