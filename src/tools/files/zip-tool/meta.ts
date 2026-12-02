import { Archive } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'zip-tool',
  name: 'ZIP Create & Extract',
  description: 'Inspect, extract, or create .zip archives locally using fast in-browser compression.',
  category: 'files',
  icon: Archive,
  accepts: ['archive', 'any'],
  multiple: true,
  keywords: ['zip', 'unzip', 'archive', 'compress', 'extract', 'pack'],
  presets: [
    { id: 'zip-extract', name: 'Extract ZIP Archive', values: { mode: 'extract' } },
    { id: 'zip-create', name: 'Create ZIP Archive', values: { mode: 'create' } },
  ],
  load: () => import('./index'),
};

export default meta;
