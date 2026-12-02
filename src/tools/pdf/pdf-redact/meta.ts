import { ShieldAlert } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'pdf-redact',
  name: 'Secure PDF Redactor',
  description: 'Draw black redaction boxes and permanently rasterize redacted pages so hidden text is destroyed.',
  category: 'pdf',
  icon: ShieldAlert,
  accepts: ['pdf'],
  keywords: ['redact pdf', 'censor pdf', 'black out pdf', 'privacy', 'permanent redaction'],
  load: () => import('./index'),
};

export default meta;
