import { Percent } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'percentage-calculator',
  name: 'Percentage Calculator',
  description: 'Compute X% of Y, what % X is of Y, percentage increase/decrease, and percentage difference.',
  category: 'utilities',
  icon: Percent,
  keywords: ['percentage', 'percent', 'percent change', 'percent increase', 'percent decrease', 'percent difference'],
  load: () => import('./index'),
};

export default meta;
