import { Type } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'font-inspector',
  name: 'Local Font Inspector',
  description: 'Inspect TTF, OTF, WOFF, and WOFF2 fonts locally with waterfall preview, metadata, and glyph grid.',
  category: 'design',
  icon: Type,
  accepts: ['font'],
  keywords: ['font viewer', 'font inspector', 'ttf', 'otf', 'woff2', 'glyphs', 'specimen'],
  load: () => import('./index'),
};

export default meta;
