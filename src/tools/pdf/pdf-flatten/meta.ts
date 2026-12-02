import { Layers3 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-flatten',
  name: 'Flatten PDF Forms & Pages',
  description: 'Bake fillable AcroForm fields into static content or rasterize every page into non-selectable images.',
  category: 'pdf',
  icon: Layers3,
  accepts: ['pdf'],
  keywords: ['flatten pdf', 'flatten form', 'rasterize pdf', 'non editable pdf'],
  load: () => import('./index'),
};

export default meta;
