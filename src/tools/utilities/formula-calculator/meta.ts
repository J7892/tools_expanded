import { Sigma } from 'lucide-react';
import { FORMULAS } from '@/lib/formulas';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'formula-calculator',
  name: 'Multi-Formula Workbench',
  description: '17 domain calculators in one place: Simple Interest, SIP, Inflation, Rule of 72, Margin/Markup, Break-Even, ROI, Salary, Unit Price, Fuel, Electricity, BMI, Pace, Ohm’s Law, Geometry, and Quadratic Solver.',
  category: 'utilities',
  icon: Sigma,
  keywords: [
    'formula',
    'simple interest',
    'sip',
    'inflation',
    'rule of 72',
    'savings goal',
    'margin',
    'markup',
    'break even',
    'roi',
    'salary',
    'hourly',
    'unit price',
    'fuel cost',
    'electricity',
    'kwh',
    'bmi',
    'pace',
    'ohms law',
    'circle',
    'cylinder',
    'quadratic',
  ],
  presets: FORMULAS.map((f) => ({
    id: f.id,
    name: f.name,
    description: f.description,
    keywords: [f.group.toLowerCase(), f.id],
    values: { formulaId: f.id },
  })),
  load: () => import('./index'),
};

export default meta;
