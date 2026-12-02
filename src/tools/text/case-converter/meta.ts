import { CaseSensitive } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'case-converter',
  name: 'Case Converter',
  description: 'Convert text across all 12 naming styles (camel, Pascal, snake, kebab, Title, CONSTANT, etc.).',
  category: 'text',
  icon: CaseSensitive,
  accepts: ['text'],
  keywords: ['camelCase', 'PascalCase', 'snake_case', 'kebab-case', 'uppercase', 'lowercase', 'title case'],
  presets: [
    { id: 'camel-case', name: 'camelCase', values: { highlight: 'camel' } },
    { id: 'snake-case', name: 'snake_case', values: { highlight: 'snake' } },
    { id: 'kebab-case', name: 'kebab-case', values: { highlight: 'kebab' } },
    { id: 'title-case', name: 'Title Case', values: { highlight: 'title' } },
    { id: 'constant-case', name: 'CONSTANT_CASE', values: { highlight: 'constant' } },
  ],
  load: () => import('./index'),
};

export default meta;
