import { ArrowLeftRight } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'unit-converter',
  name: 'Unit Converter',
  description: 'Convert length, mass, temperature, data storage, speed, area, volume, and pressure.',
  category: 'utilities',
  icon: ArrowLeftRight,
  keywords: ['unit', 'length', 'weight', 'mass', 'temperature', 'celsius', 'fahrenheit', 'bytes', 'speed', 'volume'],
  presets: [
    { id: 'length-converter', name: 'Length Converter', values: { domain: 'length' } },
    { id: 'weight-converter', name: 'Weight & Mass Converter', values: { domain: 'weight' } },
    { id: 'temperature-converter', name: 'Temperature Converter', values: { domain: 'temperature' } },
    { id: 'data-converter', name: 'Data Size (KB/MB/GiB)', values: { domain: 'data' } },
    { id: 'speed-converter', name: 'Speed Converter', values: { domain: 'speed' } },
  ],
  load: () => import('./index'),
};

export default meta;
