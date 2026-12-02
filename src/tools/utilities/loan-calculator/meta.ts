import { Landmark } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'loan-calculator',
  name: 'Loan & Mortgage Amortization',
  description: 'Calculate monthly payments, total interest, and a full amortization schedule with CSV export.',
  category: 'utilities',
  icon: Landmark,
  keywords: ['loan', 'mortgage', 'emi', 'amortization', 'monthly payment', 'apr', 'interest', 'finance'],
  presets: [
    { id: 'mortgage-30y', name: '30-Year Fixed Mortgage', values: { principal: 400000, apr: 6.5, years: 30 } },
    { id: 'auto-loan', name: '5-Year Auto Loan', values: { principal: 35000, apr: 5.9, years: 5 } },
  ],
  load: () => import('./index'),
};

export default meta;
