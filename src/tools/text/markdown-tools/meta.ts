import { FileText } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'markdown-tools',
  name: 'Markdown Converter & Utilities',
  description: 'Convert Markdown ↔ HTML, build Markdown tables visually, and generate a Table of Contents.',
  category: 'text',
  icon: FileText,
  accepts: ['markdown', 'text'],
  keywords: ['markdown to html', 'html to markdown', 'markdown table', 'toc', 'table of contents'],
  presets: [
    { id: 'markdown-to-html', name: 'Markdown to HTML', values: { mode: 'md-to-html' } },
    { id: 'html-to-markdown', name: 'HTML to Markdown', values: { mode: 'html-to-md' } },
    { id: 'markdown-table', name: 'Markdown Table Generator', values: { mode: 'table' } },
    { id: 'markdown-toc', name: 'Markdown TOC Generator', values: { mode: 'toc' } },
  ],
  load: () => import('./index'),
};

export default meta;
