import { FileSearch } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-structure',
  name: 'PDF Structure & Forensics',
  description: 'Inspect PDF header version, page count, dimensions, orientation, form fields, and outlines.',
  category: 'pdf',
  icon: FileSearch,
  accepts: ['pdf'],
  keywords: ['pdf page counter', 'pdf dimensions', 'pdf version', 'pdf fonts', 'pdf structure', 'pdf forms'],
  presets: [
    { id: 'pdf-page-dimensions', name: 'PDF Page Dimensions', values: {} },
    { id: 'pdf-version', name: 'PDF Version & Forensics', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
