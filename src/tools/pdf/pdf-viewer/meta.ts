import { BookOpen } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-viewer',
  name: 'PDF Reader & Viewer',
  description: 'Read local PDFs privately with zoom, keyboard navigation, and instant text search.',
  category: 'pdf',
  icon: BookOpen,
  accepts: ['pdf'],
  keywords: ['pdf viewer', 'pdf reader', 'open pdf', 'read pdf', 'search pdf'],
  load: () => import('./index'),
};

export default meta;
