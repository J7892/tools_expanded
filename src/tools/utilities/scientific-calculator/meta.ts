import { Calculator } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'scientific-calculator',
  name: 'Scientific Calculator',
  description: 'CSP-safe scientific expression evaluator with trig (DEG/RAD), logarithms, factorials, constants, and history.',
  category: 'utilities',
  icon: Calculator,
  keywords: ['scientific calculator', 'math', 'trig', 'sin', 'cos', 'tan', 'log', 'ln', 'factorial', 'expression'],
  load: () => import('./index'),
};

export default meta;
