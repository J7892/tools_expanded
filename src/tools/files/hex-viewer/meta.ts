import { Binary } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'hex-viewer',
  name: 'Hex Viewer & Byte Inspector',
  description: 'Inspect any binary file in hex + ASCII with offset jump, byte search, and integer/float decoding.',
  category: 'files',
  icon: Binary,
  accepts: ['any'],
  keywords: ['hex', 'binary', 'hex editor', 'hex dump', 'bytes', 'offset', 'inspector'],
  load: () => import('./index'),
};

export default meta;
