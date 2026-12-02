import { CopyCheck } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'duplicate-files',
  name: 'Duplicate File Finder',
  description: 'Detect exact byte-for-byte duplicate files using local SHA-256 hashing and export unique files as ZIP.',
  category: 'files',
  icon: CopyCheck,
  accepts: ['any'],
  multiple: true,
  keywords: ['duplicate', 'dedupe', 'same files', 'sha256', 'wasted space'],
  load: () => import('./index'),
};

export default meta;
