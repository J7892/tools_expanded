import { MessageSquareText } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-caption',
  name: 'Meme & Image Captioner',
  description: 'Add classic top/bottom Impact meme captions or a clean banner caption bar to any image.',
  category: 'images',
  icon: MessageSquareText,
  accepts: ['image'],
  keywords: ['meme', 'caption', 'add text to image', 'top text', 'bottom text'],
  presets: [
    { id: 'meme-generator', name: 'Meme Generator', values: { style: 'meme' } },
    { id: 'add-caption', name: 'Caption Banner', values: { style: 'banner' } },
  ],
  load: () => import('./index'),
};

export default meta;
