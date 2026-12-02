import { CalendarClock } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'date-tools',
  name: 'ISO Week, Epoch & Date Utilities',
  description: 'Inspect ISO week numbers, day-of-year, leap years, and convert Unix timestamps ↔ ISO 8601.',
  category: 'utilities',
  icon: CalendarClock,
  keywords: ['week number', 'iso 8601', 'unix timestamp', 'epoch', 'day of year', 'leap year'],
  presets: [
    { id: 'week-number', name: 'ISO Week Number', values: {} },
    { id: 'timestamp-converter', name: 'Unix Timestamp ↔ ISO', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
