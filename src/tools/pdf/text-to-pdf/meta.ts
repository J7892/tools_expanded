import { FilePlus2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'text-to-pdf',
  name: 'Text / Markdown to PDF',
  description: 'Convert plain text, Markdown, or HTML into a clean paginated A4 or US Letter PDF.',
  category: 'pdf',
  icon: FilePlus2,
  accepts: ['text', 'markdown'],
  keywords: ['text to pdf', 'markdown to pdf', 'html to pdf', 'create pdf', 'txt to pdf'],
  presets: [
    { id: 'markdown-to-pdf', name: 'Markdown to PDF', values: { stripMd: true } },
    { id: 'txt-to-pdf', name: 'Plain Text to PDF', values: { stripMd: false } },
  ],
  load: () => import('./index'),
};

export default meta;
