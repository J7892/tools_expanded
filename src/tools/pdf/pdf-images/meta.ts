import { ImageDown } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-images',
  name: 'Extract PDF Embedded Images',
  description: 'Scan a PDF for embedded raster images and export them as individual PNGs or a ZIP archive.',
  category: 'pdf',
  icon: ImageDown,
  accepts: ['pdf'],
  keywords: ['extract images from pdf', 'pdf images', 'pull photos from pdf'],
  load: () => import('./index'),
};

export default meta;
