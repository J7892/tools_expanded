export interface FormulaField {
  key: string;
  label: string;
  defaultVal: number;
  step?: number;
}

export interface FormulaDef {
  id: string;
  name: string;
  group: 'Finance' | 'Business' | 'Everyday' | 'Health & Fitness' | 'Science & Math';
  description: string;
  fields: FormulaField[];
  compute: (v: Record<string, number>) => Array<{ label: string; value: string }>;
}

const f2 = (n: number) => (Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—');
const f4 = (n: number) => (Number.isFinite(n) ? Number(n.toPrecision(5)).toString() : '—');

export const FORMULAS: FormulaDef[] = [
  {
    id: 'simple-interest',
    name: 'Simple Interest',
    group: 'Finance',
    description: 'Non-compounding interest on a principal amount.',
    fields: [
      { key: 'p', label: 'Principal ($)', defaultVal: 10000 },
      { key: 'r', label: 'Annual Rate (%)', defaultVal: 5, step: 0.1 },
      { key: 't', label: 'Years', defaultVal: 3, step: 0.5 },
    ],
    compute: ({ p, r, t }) => {
      const interest = (p * r * t) / 100;
      return [
        { label: 'Interest Earned', value: `$${f2(interest)}` },
        { label: 'Final Total', value: `$${f2(p + interest)}` },
      ];
    },
  },
  {
    id: 'sip-calculator',
    name: 'Monthly SIP / Recurring Investment',
    group: 'Finance',
    description: 'Future value of fixed monthly investments compounded monthly.',
    fields: [
      { key: 'm', label: 'Monthly Contribution ($)', defaultVal: 500 },
      { key: 'r', label: 'Expected Annual Return (%)', defaultVal: 8, step: 0.25 },
      { key: 'y', label: 'Years', defaultVal: 10 },
    ],
    compute: ({ m, r, y }) => {
      const i = r / 100 / 12;
      const n = y * 12;
      const fv = i === 0 ? m * n : m * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
      const invested = m * n;
      return [
        { label: 'Future Value', value: `$${f2(fv)}` },
        { label: 'Total Invested', value: `$${f2(invested)}` },
        { label: 'Estimated Gain', value: `$${f2(fv - invested)}` },
      ];
    },
  },
  {
    id: 'inflation-calculator',
    name: 'Inflation & Purchasing Power',
    group: 'Finance',
    description: 'See how inflation erodes purchasing power over time.',
    fields: [
      { key: 'amt', label: 'Amount Today ($)', defaultVal: 1000 },
      { key: 'r', label: 'Annual Inflation (%)', defaultVal: 3, step: 0.1 },
      { key: 'y', label: 'Years', defaultVal: 10 },
    ],
    compute: ({ amt, r, y }) => {
      const factor = Math.pow(1 + r / 100, y);
      return [
        { label: 'Equivalent Future Cost', value: `$${f2(amt * factor)}` },
        { label: 'Future Purchasing Power of Today’s $', value: `$${f2(amt / factor)}` },
      ];
    },
  },
  {
    id: 'rule-of-72',
    name: 'Rule of 72 (Doubling Time)',
    group: 'Finance',
    description: 'Approximate and exact years to double an investment.',
    fields: [{ key: 'r', label: 'Annual Return (%)', defaultVal: 7, step: 0.25 }],
    compute: ({ r }) => {
      const approx = r > 0 ? 72 / r : NaN;
      const exact = r > 0 ? Math.log(2) / Math.log(1 + r / 100) : NaN;
      return [
        { label: 'Rule of 72 Estimate', value: `${f2(approx)} years` },
        { label: 'Exact Doubling Time', value: `${f2(exact)} years` },
      ];
    },
  },
  {
    id: 'savings-goal',
    name: 'Savings Goal Planner',
    group: 'Finance',
    description: 'Monthly savings required to reach a target goal.',
    fields: [
      { key: 'goal', label: 'Target Goal ($)', defaultVal: 25000 },
      { key: 'cur', label: 'Current Savings ($)', defaultVal: 5000 },
      { key: 'm', label: 'Months to Goal', defaultVal: 24 },
    ],
    compute: ({ goal, cur, m }) => {
      const rem = Math.max(0, goal - cur);
      return [
        { label: 'Remaining Needed', value: `$${f2(rem)}` },
        { label: 'Required Monthly Savings', value: `$${f2(rem / Math.max(1, m))}` },
      ];
    },
  },
  {
    id: 'margin-markup',
    name: 'Profit Margin & Markup',
    group: 'Business',
    description: 'Gross profit, margin %, and markup % from cost and price.',
    fields: [
      { key: 'cost', label: 'Unit Cost ($)', defaultVal: 40 },
      { key: 'price', label: 'Selling Price ($)', defaultVal: 65 },
    ],
    compute: ({ cost, price }) => {
      const profit = price - cost;
      const margin = price > 0 ? (profit / price) * 100 : 0;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      return [
        { label: 'Gross Profit', value: `$${f2(profit)}` },
        { label: 'Profit Margin', value: `${f2(margin)}%` },
        { label: 'Markup', value: `${f2(markup)}%` },
      ];
    },
  },
  {
    id: 'break-even',
    name: 'Break-Even Point',
    group: 'Business',
    description: 'Units and revenue needed to cover fixed costs.',
    fields: [
      { key: 'fixed', label: 'Fixed Costs ($)', defaultVal: 12000 },
      { key: 'price', label: 'Unit Selling Price ($)', defaultVal: 50 },
      { key: 'varCost', label: 'Variable Cost / Unit ($)', defaultVal: 20 },
    ],
    compute: ({ fixed, price, varCost }) => {
      const contrib = price - varCost;
      const units = contrib > 0 ? Math.ceil(fixed / contrib) : NaN;
      return [
        { label: 'Contribution / Unit', value: `$${f2(contrib)}` },
        { label: 'Break-Even Units', value: Number.isFinite(units) ? units.toLocaleString() : 'N/A' },
        { label: 'Break-Even Revenue', value: `$${f2(units * price)}` },
      ];
    },
  },
  {
    id: 'roi-calculator',
    name: 'ROI (Return on Investment)',
    group: 'Business',
    description: 'Net profit and percentage return on an investment.',
    fields: [
      { key: 'cost', label: 'Initial Investment ($)', defaultVal: 5000 },
      { key: 'ret', label: 'Final Return ($)', defaultVal: 7250 },
    ],
    compute: ({ cost, ret }) => {
      const net = ret - cost;
      const roi = cost > 0 ? (net / cost) * 100 : 0;
      return [
        { label: 'Net Gain / Loss', value: `$${f2(net)}` },
        { label: 'ROI', value: `${f2(roi)}%` },
      ];
    },
  },
  {
    id: 'salary-converter',
    name: 'Salary ↔ Hourly Pay',
    group: 'Business',
    description: 'Convert annual salary into monthly, bi-weekly, weekly, and hourly pay.',
    fields: [
      { key: 'annual', label: 'Annual Salary ($)', defaultVal: 100000 },
      { key: 'hrs', label: 'Hours / Week', defaultVal: 40 },
    ],
    compute: ({ annual, hrs }) => {
      const hourly = annual / (52 * Math.max(1, hrs));
      return [
        { label: 'Hourly Rate', value: `$${f2(hourly)}/hr` },
        { label: 'Weekly', value: `$${f2(annual / 52)}` },
        { label: 'Bi-Weekly', value: `$${f2(annual / 26)}` },
        { label: 'Monthly', value: `$${f2(annual / 12)}` },
      ];
    },
  },
  {
    id: 'unit-price',
    name: 'Unit Price Comparator',
    group: 'Everyday',
    description: 'Compare two package sizes & prices to see which is cheaper per unit.',
    fields: [
      { key: 'p1', label: 'Option A Price ($)', defaultVal: 5.99, step: 0.01 },
      { key: 'q1', label: 'Option A Quantity (g/oz/ct)', defaultVal: 16 },
      { key: 'p2', label: 'Option B Price ($)', defaultVal: 8.49, step: 0.01 },
      { key: 'q2', label: 'Option B Quantity (g/oz/ct)', defaultVal: 24 },
    ],
    compute: ({ p1, q1, p2, q2 }) => {
      const u1 = p1 / Math.max(0.0001, q1);
      const u2 = p2 / Math.max(0.0001, q2);
      const winner = u1 < u2 ? 'Option A' : u2 < u1 ? 'Option B' : 'Tie';
      return [
        { label: 'Option A / Unit', value: `$${u1.toFixed(4)}` },
        { label: 'Option B / Unit', value: `$${u2.toFixed(4)}` },
        { label: 'Better Value', value: winner },
      ];
    },
  },
  {
    id: 'fuel-cost',
    name: 'Trip Fuel Cost',
    group: 'Everyday',
    description: 'Estimate total fuel needed and trip cost.',
    fields: [
      { key: 'dist', label: 'Distance (miles or km)', defaultVal: 300 },
      { key: 'eff', label: 'Efficiency (MPG or km/L)', defaultVal: 30 },
      { key: 'price', label: 'Fuel Price / Unit ($)', defaultVal: 3.65, step: 0.05 },
    ],
    compute: ({ dist, eff, price }) => {
      const fuel = dist / Math.max(0.1, eff);
      return [
        { label: 'Fuel Needed', value: `${f2(fuel)} gal/L` },
        { label: 'Total Trip Cost', value: `$${f2(fuel * price)}` },
      ];
    },
  },
  {
    id: 'electricity-cost',
    name: 'Electricity & kWh Cost',
    group: 'Everyday',
    description: 'Monthly and annual power cost of any appliance.',
    fields: [
      { key: 'watts', label: 'Device Power (Watts)', defaultVal: 150 },
      { key: 'hrs', label: 'Hours / Day', defaultVal: 8 },
      { key: 'rate', label: 'Rate ($ / kWh)', defaultVal: 0.16, step: 0.01 },
    ],
    compute: ({ watts, hrs, rate }) => {
      const kwhDay = (watts * hrs) / 1000;
      return [
        { label: 'Daily Energy', value: `${f2(kwhDay)} kWh` },
        { label: 'Monthly Cost (30d)', value: `$${f2(kwhDay * 30 * rate)}` },
        { label: 'Yearly Cost', value: `$${f2(kwhDay * 365 * rate)}` },
      ];
    },
  },
  {
    id: 'bmi-calculator',
    name: 'BMI (Body Mass Index)',
    group: 'Health & Fitness',
    description: 'Body mass index from metric height and weight.',
    fields: [
      { key: 'kg', label: 'Weight (kg)', defaultVal: 72 },
      { key: 'cm', label: 'Height (cm)', defaultVal: 175 },
    ],
    compute: ({ kg, cm }) => {
      const m = Math.max(0.5, cm / 100);
      const bmi = kg / (m * m);
      const cat =
        bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
      return [
        { label: 'BMI', value: f2(bmi) },
        { label: 'Category', value: cat },
      ];
    },
  },
  {
    id: 'pace-calculator',
    name: 'Running Pace & Speed',
    group: 'Health & Fitness',
    description: 'Pace per km/mile and average speed from distance and time.',
    fields: [
      { key: 'dist', label: 'Distance (km)', defaultVal: 10, step: 0.5 },
      { key: 'mins', label: 'Total Time (minutes)', defaultVal: 50 },
    ],
    compute: ({ dist, mins }) => {
      const paceKm = mins / Math.max(0.01, dist);
      const pMin = Math.floor(paceKm);
      const pSec = Math.round((paceKm - pMin) * 60);
      const speedKph = dist / (Math.max(0.01, mins) / 60);
      return [
        { label: 'Pace / km', value: `${pMin}:${String(pSec).padStart(2, '0')} /km` },
        { label: 'Average Speed', value: `${f2(speedKph)} km/h` },
        { label: '5K / 10K / Half Est.', value: `${f2(paceKm * 5)}m / ${f2(paceKm * 10)}m / ${f2(paceKm * 21.1)}m` },
      ];
    },
  },
  {
    id: 'ohms-law',
    name: "Ohm's Law (V, I, R, P)",
    group: 'Science & Math',
    description: 'Compute current (A) and power (W) from voltage and resistance.',
    fields: [
      { key: 'v', label: 'Voltage (V)', defaultVal: 12 },
      { key: 'r', label: 'Resistance (Ω)', defaultVal: 100 },
    ],
    compute: ({ v, r }) => {
      const i = v / Math.max(1e-9, r);
      return [
        { label: 'Current (I)', value: `${f4(i)} A (${f2(i * 1000)} mA)` },
        { label: 'Power (P)', value: `${f4(v * i)} W` },
      ];
    },
  },
  {
    id: 'circle-geometry',
    name: 'Circle & Cylinder Geometry',
    group: 'Science & Math',
    description: 'Circumference, area, and cylinder volume from radius & height.',
    fields: [
      { key: 'r', label: 'Radius', defaultVal: 5 },
      { key: 'h', label: 'Height (for cylinder)', defaultVal: 10 },
    ],
    compute: ({ r, h }) => {
      const area = Math.PI * r * r;
      return [
        { label: 'Diameter', value: f4(2 * r) },
        { label: 'Circumference', value: f4(2 * Math.PI * r) },
        { label: 'Circle Area', value: f4(area) },
        { label: 'Cylinder Volume', value: f4(area * h) },
      ];
    },
  },
  {
    id: 'quadratic-solver',
    name: 'Quadratic Equation (ax² + bx + c = 0)',
    group: 'Science & Math',
    description: 'Compute discriminant and real/complex roots.',
    fields: [
      { key: 'a', label: 'a', defaultVal: 1 },
      { key: 'b', label: 'b', defaultVal: -5 },
      { key: 'c', label: 'c', defaultVal: 6 },
    ],
    compute: ({ a, b, c }) => {
      if (a === 0) return [{ label: 'Root', value: b !== 0 ? f4(-c / b) : 'Invalid' }];
      const d = b * b - 4 * a * c;
      if (d >= 0) {
        const s = Math.sqrt(d);
        return [
          { label: 'Discriminant (Δ)', value: f4(d) },
          { label: 'x₁', value: f4((-b + s) / (2 * a)) },
          { label: 'x₂', value: f4((-b - s) / (2 * a)) },
        ];
      }
      const real = -b / (2 * a);
      const imag = Math.sqrt(-d) / (2 * a);
      return [
        { label: 'Discriminant (Δ)', value: f4(d) },
        { label: 'Complex Roots', value: `${f4(real)} ± ${f4(imag)}i` },
      ];
    },
  },
];
