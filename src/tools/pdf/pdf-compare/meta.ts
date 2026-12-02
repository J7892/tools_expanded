import { FileDiff } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-compare',
  name: 'Compare Two PDFs',
  description: 'Compare two PDF documents page-by-page with text diff and visual pixel difference heatmap.',
  category: 'pdf',
  icon: FileDiff,
  accepts: ['pdf'],
  multiple: true,
  keywords: ['compare pdf', 'pdf diff', 'visual pdf diff', 'text pdf diff'],
  load: () => import('./index'),
};

export default meta;
