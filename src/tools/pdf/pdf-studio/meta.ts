import { LayoutGrid } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-studio',
  name: 'PDF Page Studio',
  description: 'Visually reorder, rotate, duplicate, reverse, delete, or insert blank PDF pages.',
  category: 'pdf',
  icon: LayoutGrid,
  accepts: ['pdf'],
  keywords: ['organize', 'reorder', 'rotate', 'delete pages', 'duplicate', 'reverse', 'blank page', 'pdf'],
  presets: [
    { id: 'pdf-rotate', name: 'Rotate PDF Pages', values: { hint: 'rotate' } },
    { id: 'pdf-delete-pages', name: 'Delete PDF Pages', values: { hint: 'delete' } },
    { id: 'pdf-reorder', name: 'Reorder PDF Pages', values: { hint: 'reorder' } },
    { id: 'pdf-reverse', name: 'Reverse PDF Order', values: { autoReverse: true } },
  ],
  load: () => import('./index'),
};

export default meta;
