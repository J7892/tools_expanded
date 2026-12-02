import { CalendarRange } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'date-difference',
  name: 'Date Difference & Add Days',
  description: 'Calculate exact days, weeks, and business days between two dates, or add/subtract days.',
  category: 'utilities',
  icon: CalendarRange,
  keywords: ['date difference', 'days between', 'business days', 'workdays', 'add days'],
  presets: [
    { id: 'add-days', name: 'Add / Subtract Days', values: { tab: 'add' } },
  ],
  load: () => import('./index'),
};

export default meta;
