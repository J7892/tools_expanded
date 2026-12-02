import { Grid } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-layout',
  name: 'PDF Layout (N-Up, Resize & Crop)',
  description: 'Arrange PDFs as 2-up or 4-up sheets, resize to A4/Letter, add margins, or trim page edges.',
  category: 'pdf',
  icon: Grid,
  accepts: ['pdf'],
  keywords: ['n-up', '2-up', '4-up', 'resize pdf', 'crop pdf', 'pdf margins', 'a4', 'letter'],
  presets: [
    { id: 'pdf-2-up', name: '2-Up PDF Sheets', values: { mode: '2-up' } },
    { id: 'pdf-4-up', name: '4-Up PDF Sheets', values: { mode: '4-up' } },
    { id: 'pdf-resize-a4', name: 'Resize PDF to A4', values: { mode: 'resize-a4' } },
    { id: 'pdf-crop', name: 'Crop PDF Margins', values: { mode: 'crop' } },
  ],
  load: () => import('./index'),
};

export default meta;
