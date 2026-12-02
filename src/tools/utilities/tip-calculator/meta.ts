import { Receipt } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'tip-calculator',
  name: 'Tip & Bill Split Calculator',
  description: 'Calculate tip amounts, split bills evenly across any number of people, and optionally round up totals.',
  category: 'utilities',
  icon: Receipt,
  keywords: ['tip', 'gratuity', 'bill split', 'restaurant', 'per person', 'dinner'],
  load: () => import('./index'),
};

export default meta;
