import { Sparkles } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'css-generator',
  name: 'CSS UI Effects Generator',
  description: 'Generate Glassmorphism, Neumorphism, Neo-Brutalism, Blob border-radius, and Clip-Path CSS.',
  category: 'design',
  icon: Sparkles,
  keywords: ['glassmorphism', 'neumorphism', 'neo brutalism', 'css blob', 'clip path', 'css button'],
  presets: [
    { id: 'glassmorphism-generator', name: 'Glassmorphism CSS', values: { mode: 'glass' } },
    { id: 'css-blob-generator', name: 'Organic CSS Blob', values: { mode: 'blob' } },
    { id: 'clip-path-generator', name: 'CSS Clip-Path Shapes', values: { mode: 'clip' } },
  ],
  load: () => import('./index'),
};

export default meta;
