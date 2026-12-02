import { ScanLine } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'qr-scanner',
  name: 'QR Code Scanner',
  description: 'Decode QR codes from uploaded images, pasted screenshots, or your webcam locally.',
  category: 'utilities',
  icon: ScanLine,
  accepts: ['image'],
  keywords: ['qr scanner', 'qr reader', 'decode qr', 'scan qr code'],
  load: () => import('./index'),
};

export default meta;
