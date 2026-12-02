import { Unlock } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-password',
  name: 'Unlock Restricted PDF',
  description: 'Unlock a PDF you have the password for (or remove print/copy restrictions) completely locally.',
  category: 'pdf',
  icon: Unlock,
  accepts: ['pdf'],
  keywords: ['unlock pdf', 'remove pdf password', 'decrypt pdf', 'remove restrictions'],
  presets: [
    { id: 'pdf-unlock', name: 'Unlock PDF', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
