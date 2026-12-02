import { useMemo, useState } from 'react';
import { Card, CopyButton } from '@/components/ui/primitives';

function toRoman(num: number): string {
  if (!Number.isInteger(num) || num <= 0 || num > 3999) return '1–3999 only';
  const pairs: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [v, sym] of pairs) {
    while (n >= v) {
      out += sym;
      n -= v;
    }
  }
  return out;
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(n: number): string {
  if (!Number.isSafeInteger(n)) return 'Too large';
  if (n < 0) return `minus ${intToWords(-n)}`;
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${intToWords(n % 100)}` : ''}`;
  const scales = ['', 'thousand', 'million', 'billion', 'trillion'];
  let rem = n;
  const parts: string[] = [];
  let idx = 0;
  while (rem > 0) {
    const chunk = rem % 1000;
    if (chunk > 0) {
      parts.unshift(`${intToWords(chunk)}${scales[idx] ? ` ${scales[idx]}` : ''}`);
    }
    rem = Math.floor(rem / 1000);
    idx++;
  }
  return parts.join(' ');
}

function primeFactors(n: number): string {
  if (!Number.isInteger(n) || n < 2 || n > 1e12) return 'Enter integer 2..10¹²';
  let rem = n;
  const factors: number[] = [];
  for (let d = 2; d * d <= rem; d++) {
    while (rem % d === 0) {
      factors.push(d);
      rem /= d;
    }
  }
  if (rem > 1) factors.push(rem);
  return factors.join(' × ');
}

function parseBigIntBase(str: string, base: number): bigint | null {
  const clean = str.trim().replace(/^0[xbo]/i, '').toLowerCase();
  if (!clean) return null;
  const neg = clean.startsWith('-');
  const digits = neg ? clean.slice(1) : clean;
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
  let val = 0n;
  const b = BigInt(base);
  for (const ch of digits) {
    const d = alphabet.indexOf(ch);
    if (d < 0) return null;
    val = val * b + BigInt(d);
  }
  return neg ? -val : val;
}

export default function NumberTools() {
  const [input, setInput] = useState('2026');
  const [fromBase, setFromBase] = useState(10);
  const [customBase, setCustomBase] = useState(36);

  const big = useMemo(() => parseBigIntBase(input, fromBase), [input, fromBase]);
  const asNum = big !== null && big >= BigInt(-Number.MAX_SAFE_INTEGER) && big <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(big) : null;

  const outputs = big !== null
    ? [
        { label: 'Binary (Base 2)', val: big.toString(2) },
        { label: 'Octal (Base 8)', val: big.toString(8) },
        { label: 'Decimal (Base 10)', val: big.toString(10) },
        { label: 'Hexadecimal (Base 16)', val: big.toString(16).toUpperCase() },
        { label: `Custom Base ${customBase}`, val: big.toString(customBase).toUpperCase() },
        { label: 'Roman Numerals', val: asNum !== null ? toRoman(asNum) : '—' },
        { label: 'English Words', val: asNum !== null ? intToWords(asNum) : '—' },
        { label: 'Prime Factors', val: asNum !== null ? primeFactors(asNum) : '—' },
      ]
    : [];

  return (
    <div className="space-y-4">
      <Card className="grid gap-3 p-4 sm:grid-cols-3 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Input Number</span>
          <input value={input} onChange={(e) => setInput(e.target.value)} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Input Base (2–36)</span>
          <input type="number" min={2} max={36} value={fromBase} onChange={(e) => setFromBase(Math.max(2, Math.min(36, Number(e.target.value) || 10)))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-muted">Custom Output Base (2–36)</span>
          <input type="number" min={2} max={36} value={customBase} onChange={(e) => setCustomBase(Math.max(2, Math.min(36, Number(e.target.value) || 36)))} className="h-9 w-full rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg" />
        </label>
      </Card>

      {big === null ? (
        <Card className="p-6 text-center text-xs text-danger">Invalid digits for base {fromBase}.</Card>
      ) : (
        <Card className="divide-y divide-border overflow-hidden">
          {outputs.map((o) => (
            <div key={o.label} className="flex items-center gap-3 px-4 py-2.5 text-xs">
              <span className="w-44 shrink-0 font-medium text-muted">{o.label}</span>
              <code className="min-w-0 flex-1 break-all font-mono text-sm text-fg">{o.val}</code>
              <CopyButton text={o.val} />
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
