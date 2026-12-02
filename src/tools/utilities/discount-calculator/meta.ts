import { Tag } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'discount-calculator',
  name: 'Discount & Sales Tax Calculator',
  description: 'Calculate sale price, stacked discounts, sales tax, and total savings.',
  category: 'utilities',
  icon: Tag,
  keywords: ['discount', 'sale price', 'promo', 'coupon', 'sales tax', 'savings', 'stacked discount'],
  load: () => import('./index'),
};

export default meta;
