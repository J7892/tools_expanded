import { BadgeCheck } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-stamp',
  name: 'PDF Bates & Status Stamps',
  description: 'Apply legal Bates numbering (DOC-0001) or bordered CONFIDENTIAL/DRAFT/APPROVED stamps.',
  category: 'pdf',
  icon: BadgeCheck,
  accepts: ['pdf'],
  keywords: ['bates numbering', 'pdf stamp', 'confidential stamp', 'draft', 'approved', 'legal'],
  presets: [
    { id: 'bates-numbering', name: 'Bates Numbering', values: { mode: 'bates' } },
    { id: 'status-stamp', name: 'Status Stamp (CONFIDENTIAL)', values: { mode: 'status' } },
  ],
  load: () => import('./index'),
};

export default meta;
