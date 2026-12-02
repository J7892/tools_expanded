import { Table } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'csv-studio',
  name: 'CSV Studio',
  description: 'Inspect, filter, sort, profile columns, deduplicate, and clean CSV/TSV datasets.',
  category: 'data',
  icon: Table,
  accepts: ['csv', 'text'],
  keywords: ['csv', 'tsv', 'spreadsheet', 'table', 'profiler', 'dedupe', 'clean', 'filter', 'analyze'],
  presets: [
    { id: 'csv-analyzer', name: 'CSV Column Profiler', values: { tab: 'profile' } },
    { id: 'csv-cleaner', name: 'CSV Cleaner & Dedupe', values: { tab: 'table' } },
  ],
  load: () => import('./index'),
};

export default meta;
