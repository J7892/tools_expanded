import { EyeOff } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-redact',
  name: 'Image Blur & Redact',
  description: 'Draw boxes over sensitive areas to pixelate, blur, or permanently black them out.',
  category: 'images',
  icon: EyeOff,
  accepts: ['image'],
  keywords: ['redact', 'blur', 'pixelate', 'censor', 'hide', 'privacy', 'screenshot'],
  presets: [
    { id: 'image-pixelate', name: 'Pixelate Region', values: { mode: 'pixelate' } },
    { id: 'image-blackout', name: 'Solid Black Redact', values: { mode: 'solid' } },
  ],
  load: () => import('./index'),
};

export default meta;
