import { Link2 } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'slug-generator',
  name: 'URL Slug Generator',
  description: 'Turn titles or multi-line lists into clean ASCII URL slugs with custom separators and limits.',
  category: 'text',
  icon: Link2,
  accepts: ['text'],
  keywords: ['slug', 'url', 'permalink', 'seo', 'kebab', 'filename'],
  load: () => import('./index'),
};

export default meta;
