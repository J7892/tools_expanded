import { ArrowLeftRight } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'json-csv',
  name: 'JSON ↔ CSV Converter',
  description: 'Convert between JSON arrays and RFC-4180 CSV with nested object flattening.',
  category: 'data',
  icon: ArrowLeftRight,
  accepts: ['json', 'csv', 'text'],
  keywords: ['json to csv', 'csv to json', 'convert', 'flatten', 'spreadsheet'],
  presets: [
    { id: 'json-to-csv', name: 'JSON to CSV', values: { direction: 'json-to-csv' } },
    { id: 'csv-to-json', name: 'CSV to JSON', values: { direction: 'csv-to-json' } },
  ],
  load: () => import('./index'),
};

export default meta;
