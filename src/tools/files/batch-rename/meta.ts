import { FilePenLine } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'batch-rename',
  name: 'Batch File Renamer',
  description: 'Rename batches of files using find/replace, prefix/suffix, numbering, or case rules and download as ZIP.',
  category: 'files',
  icon: FilePenLine,
  accepts: ['any'],
  multiple: true,
  keywords: ['rename', 'batch rename', 'bulk rename', 'prefix', 'suffix', 'numbering', 'zip'],
  load: () => import('./index'),
};

export default meta;
