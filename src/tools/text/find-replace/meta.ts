import { Replace } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'find-replace',
  name: 'Find & Replace (Regex)',
  description: 'Batch find and replace across text using plain strings or regular expressions with capture groups.',
  category: 'text',
  icon: Replace,
  accepts: ['text', 'markdown'],
  keywords: ['find', 'replace', 'regex', 'substitute', 'search and replace'],
  load: () => import('./index'),
};

export default meta;
