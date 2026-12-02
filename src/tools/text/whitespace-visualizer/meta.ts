import { Eye } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'whitespace-visualizer',
  name: 'Invisible & Whitespace Inspector',
  description: 'Reveal zero-width spaces, NBSP, BOM, tabs, CRLF endings, and sanitize hidden Unicode.',
  category: 'text',
  icon: Eye,
  accepts: ['text'],
  keywords: ['whitespace', 'invisible characters', 'zero width', 'zwsp', 'nbsp', 'bom', 'crlf', 'unicode'],
  load: () => import('./index'),
};

export default meta;
