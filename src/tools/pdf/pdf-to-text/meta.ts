import { FileText } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-to-text',
  name: 'PDF to Text Extractor',
  description: 'Extract selectable text from PDF pages cleanly with optional page dividers and .txt export.',
  category: 'pdf',
  icon: FileText,
  accepts: ['pdf'],
  keywords: ['pdf to text', 'extract text from pdf', 'copy pdf text', 'pdf txt'],
  load: () => import('./index'),
};

export default meta;
