import { LayoutGrid } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'contact-sheet',
  name: 'Contact Sheet Maker',
  description: 'Arrange multiple images into a crisp captioned thumbnail grid and export as PNG.',
  category: 'images',
  icon: LayoutGrid,
  accepts: ['image'],
  multiple: true,
  keywords: ['contact sheet', 'thumbnail grid', 'photo grid', 'proof sheet', 'collage'],
  load: () => import('./index'),
};

export default meta;
