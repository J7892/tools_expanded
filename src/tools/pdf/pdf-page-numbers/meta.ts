import { Hash } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-page-numbers',
  name: 'PDF Page Numbers',
  description: 'Add customizable page numbers (top/bottom, left/center/right, skip cover) to any PDF.',
  category: 'pdf',
  icon: Hash,
  accepts: ['pdf'],
  keywords: ['page numbers', 'number pdf pages', 'footer', 'header', 'pagination'],
  load: () => import('./index'),
};

export default meta;
