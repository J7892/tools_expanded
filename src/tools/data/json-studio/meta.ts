import { Braces } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'json-studio',
  name: 'JSON Studio & Formatter',
  description: 'Format, minify, validate, sort keys, and browse nested JSON trees locally.',
  category: 'data',
  icon: Braces,
  accepts: ['json', 'text'],
  keywords: ['json', 'format', 'prettify', 'minify', 'validate', 'tree', 'sort keys'],
  presets: [
    { id: 'json-formatter', name: 'JSON Formatter', values: { mode: 'format' } },
    { id: 'json-minifier', name: 'JSON Minifier', values: { mode: 'minify' } },
    { id: 'json-sort-keys', name: 'Sort JSON Keys', values: { mode: 'sort' } },
  ],
  load: () => import('./index'),
};

export default meta;
