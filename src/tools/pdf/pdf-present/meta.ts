import { Presentation } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-present',
  name: 'PDF Slide Presenter',
  description: 'Present any PDF deck in a distraction-free fullscreen slideshow with keyboard navigation.',
  category: 'pdf',
  icon: Presentation,
  accepts: ['pdf'],
  keywords: ['present pdf', 'slideshow', 'fullscreen pdf', 'deck', 'presentation'],
  load: () => import('./index'),
};

export default meta;
