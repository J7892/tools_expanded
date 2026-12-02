import { Timer } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'timer',
  name: 'Timer, Stopwatch & Pomodoro',
  description: 'Countdown timer with synthesized alarm chime, lap stopwatch, and Pomodoro work/break cycles.',
  category: 'utilities',
  icon: Timer,
  keywords: ['countdown timer', 'stopwatch', 'pomodoro', 'alarm', 'laps'],
  presets: [
    { id: 'stopwatch', name: 'Stopwatch with Laps', values: { mode: 'stopwatch' } },
    { id: 'pomodoro-timer', name: 'Pomodoro Timer (25/5)', values: { mode: 'pomodoro' } },
  ],
  load: () => import('./index'),
};

export default meta;
