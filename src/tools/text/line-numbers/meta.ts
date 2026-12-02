import { ListOrdered } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'line-numbers',
  name: 'Line Numbers',
  description: 'Add customizable line numbers with padding/prefixes, or strip existing line numbers.',
  category: 'text',
  icon: ListOrdered,
  accepts: ['text'],
  keywords: ['line numbers', 'number lines', 'strip line numbers', 'prefix'],
  load: () => import('./index'),
};

export default meta;
