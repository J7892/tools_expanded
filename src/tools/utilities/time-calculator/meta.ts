import { Clock } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'time-calculator',
  name: 'Time & Duration Calculator',
  description: 'Add and subtract HH:MM:SS durations and convert totals to decimal hours, minutes, and seconds.',
  category: 'utilities',
  icon: Clock,
  keywords: ['time calculator', 'add time', 'duration', 'hours minutes seconds', 'timesheet'],
  load: () => import('./index'),
};

export default meta;
