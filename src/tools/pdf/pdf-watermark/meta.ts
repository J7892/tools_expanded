import { Stamp } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-watermark',
  name: 'PDF Watermark',
  description: 'Stamp diagonal, centered, or tiled text watermarks onto every page of a PDF.',
  category: 'pdf',
  icon: Stamp,
  accepts: ['pdf'],
  keywords: ['pdf watermark', 'confidential', 'draft', 'stamp pdf'],
  load: () => import('./index'),
};

export default meta;
