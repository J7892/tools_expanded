import { FileCog } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-inspector',
  name: 'PDF Metadata Editor & Scrubber',
  description: 'Inspect, edit, or strip PDF Title, Author, Subject, Keywords, Creator, and Producer fields.',
  category: 'pdf',
  icon: FileCog,
  accepts: ['pdf'],
  keywords: ['pdf metadata', 'edit pdf metadata', 'strip pdf metadata', 'pdf author', 'scrub pdf'],
  presets: [
    { id: 'pdf-metadata-scrub', name: 'Scrub PDF Metadata', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
