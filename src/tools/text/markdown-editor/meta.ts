import { FileCode2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'markdown-editor',
  name: 'Markdown Editor & Preview',
  description: 'Write and preview Markdown locally with strict XSS sanitization and zero remote image leaks.',
  category: 'text',
  icon: FileCode2,
  accepts: ['markdown', 'text'],
  keywords: ['markdown', 'md', 'preview', 'readme', 'editor', 'html export'],
  presets: [
    { id: 'markdown-preview', name: 'Markdown Full Preview', values: { layout: 'preview' } },
  ],
  load: () => import('./index'),
};

export default meta;
