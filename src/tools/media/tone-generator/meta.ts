import { Radio } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'tone-generator',
  name: 'Tone, Noise & BPM Generator',
  description: 'Generate sine/square/saw/triangle tones, white/pink/brown noise, binaural beats, DTMF, and metronome.',
  category: 'media',
  icon: Radio,
  keywords: ['tone generator', 'frequency', 'white noise', 'pink noise', 'binaural beats', 'metronome', 'dtmf', 'bpm'],
  presets: [
    { id: 'noise-generator', name: 'White / Pink / Brown Noise', values: { mode: 'noise' } },
    { id: 'binaural-beats', name: 'Binaural Beats', values: { mode: 'binaural' } },
    { id: 'metronome', name: 'Metronome & BPM Tap', values: { mode: 'metronome' } },
  ],
  load: () => import('./index'),
};

export default meta;
