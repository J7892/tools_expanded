import { Sigma } from 'lucide-react';
import type { ToolDefinition } from '@/registry/types';

const meta: ToolDefinition = {
  id: 'statistics-calculator',
  name: 'Statistics & Regression',
  description: 'Compute mean, median, std dev, percentiles, histogram, and linear regression from numbers.',
  category: 'data',
  icon: Sigma,
  accepts: ['text', 'csv'],
  keywords: ['statistics', 'mean', 'median', 'standard deviation', 'variance', 'percentiles', 'histogram', 'regression'],
  presets: [
    { id: 'linear-regression', name: 'Linear Regression (X, Y)', values: { mode: 'regression' } },
  ],
  load: () => import('./index'),
};

export default meta;
