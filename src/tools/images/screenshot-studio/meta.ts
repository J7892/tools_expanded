import { AppWindow } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'screenshot-studio',
  name: 'Screenshot Studio',
  description: 'Frame screenshots with macOS/Windows/browser chrome, gradient backdrops, padding, and shadows.',
  category: 'images',
  icon: AppWindow,
  accepts: ['image'],
  keywords: ['screenshot', 'mockup', 'browser frame', 'macos frame', 'windows frame', 'shadow', 'backdrop'],
  presets: [
    { id: 'macos-window-frame', name: 'macOS Window Frame', values: { frame: 'macos' } },
    { id: 'browser-mockup', name: 'Browser Mockup', values: { frame: 'browser' } },
    { id: 'windows-window-frame', name: 'Windows Frame', values: { frame: 'windows' } },
  ],
  load: () => import('./index'),
};

export default meta;
