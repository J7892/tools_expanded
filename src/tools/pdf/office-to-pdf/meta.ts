import { FileType2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'office-to-pdf',
  name: 'DOCX & PPTX to PDF',
  description: 'Convert Word (.docx) and PowerPoint (.pptx) files into clean selectable-text PDFs locally.',
  category: 'pdf',
  icon: FileType2,
  accepts: ['archive', 'any'],
  keywords: ['docx to pdf', 'word to pdf', 'pptx to pdf', 'powerpoint to pdf', 'office to pdf'],
  presets: [
    { id: 'docx-to-pdf', name: 'Word (DOCX) to PDF', values: {} },
    { id: 'pptx-to-pdf', name: 'PowerPoint (PPTX) to PDF', values: {} },
  ],
  load: () => import('./index'),
};

export default meta;
