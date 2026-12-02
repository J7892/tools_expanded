import { Shapes } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'svg-tools',
  name: 'SVG Optimizer, Viewer, JSX & PNG',
  description: 'Sanitize and preview SVGs, minify markup, convert to React JSX, or rasterize to PNG.',
  category: 'design',
  icon: Shapes,
  accepts: ['svg', 'text'],
  keywords: ['svg optimizer', 'svg to png', 'svg to jsx', 'svg viewer', 'minify svg'],
  presets: [
    { id: 'svg-optimizer', name: 'SVG Optimizer', values: { tab: 'optimize' } },
    { id: 'svg-to-jsx', name: 'SVG to React JSX', values: { tab: 'jsx' } },
    { id: 'svg-to-png', name: 'SVG to PNG', values: { tab: 'png' } },
  ],
  load: () => import('./index'),
};

export default meta;
