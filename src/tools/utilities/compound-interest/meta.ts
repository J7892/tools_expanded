import { TrendingUp } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'compound-interest',
  name: 'Compound Interest Calculator',
  description: 'Project investment growth with recurring monthly contributions, compounding frequencies, and year-by-year charts.',
  category: 'utilities',
  icon: TrendingUp,
  keywords: ['compound interest', 'investment', 'savings', 'apy', 'retirement', 'growth', 'contributions'],
  load: () => import('./index'),
};

export default meta;
