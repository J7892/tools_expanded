import { Barcode } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'barcode-generator',
  name: 'Barcode Generator',
  description: 'Generate crisp Code 128, Code 39, and EAN-13 barcodes locally as SVG or PNG.',
  category: 'utilities',
  icon: Barcode,
  keywords: ['barcode', 'code 128', 'code 39', 'ean-13', 'upc', 'svg barcode'],
  presets: [
    { id: 'ean-barcode', name: 'EAN-13 Barcode', values: { format: 'ean13', value: '590123412345' } },
    { id: 'code39-barcode', name: 'Code 39 Barcode', values: { format: 'code39', value: 'LOCALKIT-01' } },
  ],
  load: () => import('./index'),
};

export default meta;
