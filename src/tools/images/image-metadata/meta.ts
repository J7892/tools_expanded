import { ShieldOff } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'image-metadata',
  name: 'Image Metadata & EXIF Scrubber',
  description: 'Inspect camera EXIF, GPS location, and PNG chunks — and strip metadata losslessly.',
  category: 'images',
  icon: ShieldOff,
  accepts: ['image'],
  keywords: ['exif', 'metadata', 'gps', 'location', 'strip', 'remove metadata', 'privacy', 'camera'],
  presets: [
    {
      id: 'remove-metadata',
      name: 'Remove Metadata (EXIF Scrub)',
      description: 'Losslessly strip EXIF, GPS, XMP, and PNG text chunks',
      keywords: ['exif remover', 'strip gps', 'clean photo'],
      values: { mode: 'scrub' },
    },
    {
      id: 'exif-viewer',
      name: 'EXIF & GPS Viewer',
      description: 'Inspect camera settings and GPS coordinates',
      values: { mode: 'inspect' },
    },
  ],
  load: () => import('./index'),
};

export default meta;
