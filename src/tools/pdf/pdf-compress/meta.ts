import { FileDown } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-compress',
  name: 'Compress PDF',
  description: 'Shrink PDF file size via lossless object-stream optimization or JPEG page re-compression.',
  category: 'pdf',
  icon: FileDown,
  accepts: ['pdf'],
  keywords: ['compress pdf', 'shrink pdf', 'reduce pdf size', 'optimize pdf'],
  load: () => import('./index'),
};

export default meta;
