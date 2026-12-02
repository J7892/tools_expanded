import { Eye } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'color-blindness-simulator',
  name: 'Color Blindness Simulator',
  description: 'Simulate Protanopia, Deuteranopia, Tritanopia, and Achromatopsia on palettes or uploaded images.',
  category: 'design',
  icon: Eye,
  accepts: ['image'],
  keywords: ['color blindness', 'cvd', 'protanopia', 'deuteranopia', 'tritanopia', 'accessibility'],
  load: () => import('./index'),
};

export default meta;
