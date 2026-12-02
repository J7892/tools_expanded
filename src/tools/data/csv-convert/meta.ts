import { FileSpreadsheet } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'csv-convert',
  name: 'CSV Multi-Format Converter',
  description: 'Convert CSV or TSV into Markdown tables, HTML tables, SQL INSERT statements, YAML, or TSV.',
  category: 'data',
  icon: FileSpreadsheet,
  accepts: ['csv', 'text'],
  keywords: ['csv to sql', 'csv to markdown', 'csv to html', 'csv to yaml', 'csv to tsv', 'table converter'],
  presets: [
    { id: 'csv-to-markdown', name: 'CSV to Markdown Table', values: { format: 'markdown' } },
    { id: 'csv-to-sql', name: 'CSV to SQL INSERT', values: { format: 'sql' } },
    { id: 'csv-to-html', name: 'CSV to HTML Table', values: { format: 'html' } },
    { id: 'csv-to-yaml', name: 'CSV to YAML', values: { format: 'yaml' } },
    { id: 'csv-to-tsv', name: 'CSV to TSV', values: { format: 'tsv' } },
  ],
  load: () => import('./index'),
};

export default meta;
