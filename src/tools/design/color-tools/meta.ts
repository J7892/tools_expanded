import { Palette } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'color-tools',
  name: 'Color Picker, Converter & Palette',
  description: 'Convert HEX, RGB, HSL, and OKLCH, check WCAG contrast, and generate tint/shade ramps.',
  category: 'design',
  icon: Palette,
  keywords: ['color', 'hex', 'rgb', 'hsl', 'oklch', 'palette', 'shades', 'wcag', 'contrast'],
  presets: [
    { id: 'oklch-converter', name: 'HEX to OKLCH Converter', values: {} },
    { id: 'shade-generator', name: 'Tailwind Shade Scale', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
