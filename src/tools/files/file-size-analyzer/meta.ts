import { PieChart } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'file-size-analyzer',
  name: 'File Size Analyzer',
  description: 'Break down storage usage across a batch of files by extension and spot the largest files.',
  category: 'files',
  icon: PieChart,
  accepts: ['any'],
  multiple: true,
  keywords: ['file size', 'storage', 'disk usage', 'breakdown', 'extension', 'largest files'],
  load: () => import('./index'),
};

export default meta;
