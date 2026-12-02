import { Contrast } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'contrast-checker',
  name: 'WCAG & APCA Contrast Checker',
  description: 'Check text/background color contrast against WCAG 2.1 AA/AAA and APCA Lc perceptual scores.',
  category: 'design',
  icon: Contrast,
  keywords: ['contrast', 'wcag', 'apca', 'accessibility', 'a11y', 'aa', 'aaa'],
  load: () => import('./index'),
};

export default meta;
