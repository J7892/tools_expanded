import { Binary } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'number-tools',
  name: 'Number Base, Roman & Words',
  description: 'Convert arbitrary-size integers across bases 2–36, Roman numerals, English words, and prime factors.',
  category: 'utilities',
  icon: Binary,
  keywords: ['base converter', 'binary', 'hexadecimal', 'octal', 'roman numerals', 'number to words', 'prime factors'],
  presets: [
    { id: 'roman-numerals', name: 'Roman Numerals Converter', values: {} },
    { id: 'number-to-words', name: 'Number to English Words', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
