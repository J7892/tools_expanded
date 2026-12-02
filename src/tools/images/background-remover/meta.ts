import { Eraser } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'background-remover',
  name: 'Background & Chroma-Key Remover',
  description: 'Make white/solid backgrounds transparent, lift handwritten signatures, or key out green screen.',
  category: 'images',
  icon: Eraser,
  accepts: ['image'],
  keywords: ['remove background', 'white background', 'transparent png', 'signature extractor', 'chroma key', 'green screen'],
  presets: [
    { id: 'remove-white-bg', name: 'Remove White Background', values: { mode: 'solid-global', target: '#ffffff' } },
    { id: 'signature-extractor', name: 'Signature Extractor', values: { mode: 'signature' } },
    { id: 'green-screen-remover', name: 'Green Screen Chroma-Key', values: { mode: 'chroma-green' } },
  ],
  load: () => import('./index'),
};

export default meta;
