import { QrCode } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'qr-generator',
  name: 'QR Code Generator',
  description: 'Generate crisp SVG and PNG QR codes for URLs, plain text, Wi-Fi networks, or vCards.',
  category: 'utilities',
  icon: QrCode,
  keywords: ['qr', 'qrcode', 'wifi qr', 'vcard', 'barcode', 'svg', 'png'],
  presets: [
    { id: 'wifi-qr', name: 'Wi-Fi QR Code', values: { mode: 'wifi' } },
    { id: 'vcard-qr', name: 'Contact vCard QR', values: { mode: 'vcard' } },
  ],
  load: () => import('./index'),
};

export default meta;
