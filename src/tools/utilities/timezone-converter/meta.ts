import { Globe2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'timezone-converter',
  name: 'Time Zone Converter & World Clock',
  description: 'Compare any date/time across major IANA time zones locally using Intl.DateTimeFormat.',
  category: 'utilities',
  icon: Globe2,
  keywords: ['timezone', 'world clock', 'utc', 'est', 'pst', 'cet', 'jst', 'meeting planner'],
  presets: [
    { id: 'world-clock', name: 'World Clock', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
