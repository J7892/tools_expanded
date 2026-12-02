import { LayoutTemplate } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'sprite-sheet',
  name: 'Sprite Sheet & CSS Atlas',
  description: 'Pack icons or game frames into one PNG sprite sheet with matching CSS classes and JSON coordinates.',
  category: 'images',
  icon: LayoutTemplate,
  accepts: ['image'],
  multiple: true,
  keywords: ['sprite sheet', 'css sprites', 'texture atlas', 'game frames', 'icon pack'],
  load: () => import('./index'),
};

export default meta;
