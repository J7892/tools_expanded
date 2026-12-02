import { Dices } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'random-generator',
  name: 'CSPRNG Random, Picker & Dice',
  description: 'Cryptographically secure random numbers, list picker/shuffler, coin flip, and dice roller.',
  category: 'utilities',
  icon: Dices,
  keywords: ['random number', 'random picker', 'dice roller', 'coin flip', 'shuffle list', 'csprng'],
  presets: [
    { id: 'random-picker', name: 'Random List Picker', values: { tab: 'picker' } },
    { id: 'dice-roller', name: 'Dice & Coin Roller', values: { tab: 'dice' } },
  ],
  load: () => import('./index'),
};

export default meta;
