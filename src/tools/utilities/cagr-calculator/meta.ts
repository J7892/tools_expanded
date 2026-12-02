import { LineChart } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'cagr-calculator',
  name: 'CAGR & Growth Rate Calculator',
  description: 'Compute Compound Annual Growth Rate (CAGR), total return percentage, and projected future values.',
  category: 'utilities',
  icon: LineChart,
  keywords: ['cagr', 'compound annual growth rate', 'return', 'annualized', 'projection', 'investment'],
  load: () => import('./index'),
};

export default meta;
