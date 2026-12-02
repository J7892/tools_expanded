import { PenTool } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-editor',
  name: 'PDF Sign & Annotate Editor',
  description: 'Sign PDFs with freehand ink, place text labels, or stamp signature images completely locally.',
  category: 'pdf',
  icon: PenTool,
  accepts: ['pdf'],
  keywords: ['pdf editor', 'sign pdf', 'signature', 'annotate pdf', 'add text to pdf', 'fill pdf'],
  presets: [
    { id: 'sign-pdf', name: 'Sign PDF', values: { tool: 'draw' } },
    { id: 'add-text-pdf', name: 'Add Text to PDF', values: { tool: 'text' } },
  ],
  load: () => import('./index'),
};

export default meta;
