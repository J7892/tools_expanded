export interface DescriptiveStats {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  min: number;
  max: number;
  range: number;
  variancePop: number;
  varianceSample: number;
  stdDevPop: number;
  stdDevSample: number;
  q1: number;
  q3: number;
  iqr: number;
  p90: number;
  p95: number;
  p99: number;
  skewness: number;
  sorted: number[];
}

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function parseNumberList(input: string): number[] {
  const matches = input.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) ?? [];
  return matches.map(Number).filter((n) => Number.isFinite(n));
}

export function computeDescriptiveStats(nums: number[]): DescriptiveStats | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const median = quantile(sorted, 0.5);
  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const x of sorted) {
    const c = (freq.get(x) ?? 0) + 1;
    freq.set(x, c);
    if (c > maxFreq) maxFreq = c;
  }
  const modes =
    maxFreq > 1
      ? Array.from(freq.entries())
          .filter(([, c]) => c === maxFreq)
          .map(([v]) => v)
      : [];

  let sqDiffSum = 0;
  let cubeDiffSum = 0;
  for (const x of sorted) {
    const d = x - mean;
    sqDiffSum += d * d;
    cubeDiffSum += d * d * d;
  }

  const variancePop = sqDiffSum / n;
  const varianceSample = n > 1 ? sqDiffSum / (n - 1) : 0;
  const stdDevPop = Math.sqrt(variancePop);
  const stdDevSample = Math.sqrt(varianceSample);
  const skewness = stdDevPop > 0 ? cubeDiffSum / n / Math.pow(stdDevPop, 3) : 0;

  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);

  return {
    count: n,
    sum,
    mean,
    median,
    modes,
    min,
    max,
    range,
    variancePop,
    varianceSample,
    stdDevPop,
    stdDevSample,
    q1,
    q3,
    iqr: q3 - q1,
    p90: quantile(sorted, 0.9),
    p95: quantile(sorted, 0.95),
    p99: quantile(sorted, 0.99),
    skewness,
    sorted,
  };
}

export interface LinearRegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  correlation: number;
  n: number;
}

export function computeLinearRegression(
  xs: number[],
  ys: number[]
): LinearRegressionResult | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return null;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
    sumXY += xs[i] * ys[i];
    sumX2 += xs[i] * xs[i];
    sumY2 += ys[i] * ys[i];
  }
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return null;
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const rDenom = Math.sqrt(denom * (n * sumY2 - sumY * sumY));
  const correlation = rDenom === 0 ? 0 : (n * sumXY - sumX * sumY) / rDenom;
  return {
    slope,
    intercept,
    correlation,
    rSquared: correlation * correlation,
    n,
  };
}
