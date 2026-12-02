import { Globe } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'favicon-generator',
  name: 'Favicon & App Icon Generator',
  description: 'Build multi-size favicon.ico, PNG favicons, Apple Touch, and PWA icons from an image or text.',
  category: 'images',
  icon: Globe,
  accepts: ['image', 'svg'],
  keywords: ['favicon', 'ico', 'app icon', 'pwa icons', 'apple touch icon', 'text favicon'],
  presets: [
    { id: 'text-favicon', name: 'Text / Emoji Favicon', values: { source: 'text' } },
    { id: 'image-to-ico', name: 'Image to favicon.ico', values: { source: 'image' } },
  ],
  load: () => import('./index'),
};

export default meta;
