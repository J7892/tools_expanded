import { FileDiff } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'file-compare',
  name: 'File Binary & Hash Compare',
  description: 'Compare two files by SHA-256 hash and pinpoint exact byte-level differences.',
  category: 'files',
  icon: FileDiff,
  accepts: ['any'],
  multiple: true,
  keywords: ['compare', 'binary diff', 'file diff', 'checksum compare', 'identical'],
  load: () => import('./index'),
};

export default meta;
