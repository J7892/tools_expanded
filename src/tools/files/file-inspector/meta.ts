import { FileSearch } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'file-inspector',
  name: 'File Inspector & Checksum',
  description: 'Verify true file type via magic bytes, compute SHA-256/SHA-512 hashes, and preview hex header.',
  category: 'files',
  icon: FileSearch,
  accepts: ['any'],
  keywords: ['magic bytes', 'mime', 'sha256', 'sha512', 'checksum', 'hash', 'hex', 'inspect', 'file type'],
  presets: [
    { id: 'file-checksum', name: 'File SHA-256 Checksum', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
