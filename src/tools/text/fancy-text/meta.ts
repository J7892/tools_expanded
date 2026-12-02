import { Sparkles } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'fancy-text',
  name: 'Unicode Styled Text',
  description: 'Convert plain text into Unicode bold, italic, monospace, script, small caps, strikethrough, and upside-down.',
  category: 'text',
  icon: Sparkles,
  keywords: ['fancy text', 'unicode', 'bold text', 'italic text', 'strikethrough', 'upside down', 'small caps'],
  presets: [
    { id: 'bold-text', name: 'Unicode Bold Text', values: { highlight: 'bold' } },
    { id: 'strikethrough-text', name: 'Strikethrough Text', values: { highlight: 'strikethrough' } },
    { id: 'upside-down-text', name: 'Upside Down Text', values: { highlight: 'upside-down' } },
  ],
  load: () => import('./index'),
};

export default meta;
