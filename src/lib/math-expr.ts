/**
 * CSP-safe recursive-descent scientific math expression evaluator (no eval / no Function).
 * Supports +, -, *, /, %, ^, !, parentheses, constants (pi, e), and functions (sin, cos, tan, asin, acos, atan, sqrt, abs, log, ln, exp, floor, ceil, round).
 */

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let s = '';
      while (i < expr.length && /[0-9.eE]/.test(expr[i])) {
        s += expr[i++];
        if ((s.endsWith('e') || s.endsWith('E')) && (expr[i] === '+' || expr[i] === '-')) {
          s += expr[i++];
        }
      }
      const num = Number(s);
      if (!Number.isFinite(num)) throw new Error(`Invalid number: ${s}`);
      tokens.push({ type: 'num', value: num });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) id += expr[i++];
      tokens.push({ type: 'id', value: id.toLowerCase() });
      continue;
    }
    if ('+-*/%^!(),'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }
  return tokens;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Factorial requires integer 0..170');
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function evaluateMathExpression(expr: string, angleMode: 'deg' | 'rad' = 'deg'): number {
  const tokens = tokenize(expr);
  if (tokens.length === 0) return 0;
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (x: number) => (angleMode === 'deg' ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angleMode === 'deg' ? (x * 180) / Math.PI : x);

  const parseAdd = (): number => {
    let left = parseMul();
    while (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const right = parseMul();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseMul = (): number => {
    let left = parsePow();
    while (peek()?.type === 'op' && (peek()!.value === '*' || peek()!.value === '/' || peek()!.value === '%')) {
      const op = consume().value;
      const right = parsePow();
      if (op === '*') left *= right;
      else if (op === '/') left /= right;
      else left %= right;
    }
    return left;
  };

  const parsePow = (): number => {
    const base = parseUnary();
    if (peek()?.type === 'op' && peek()!.value === '^') {
      consume();
      return Math.pow(base, parsePow());
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek()?.type === 'op' && peek()!.value === '+') {
      consume();
      return parseUnary();
    }
    if (peek()?.type === 'op' && peek()!.value === '-') {
      consume();
      return -parseUnary();
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek()?.type === 'op' && peek()!.value === '!') {
      consume();
      val = factorial(val);
    }
    return val;
  };

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');
    if (tok.type === 'num') {
      consume();
      return tok.value;
    }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const val = parseAdd();
      if (peek()?.type !== 'op' || peek()!.value !== ')') throw new Error('Missing closing ")"');
      consume();
      return val;
    }
    if (tok.type === 'id') {
      consume();
      if (tok.value === 'pi') return Math.PI;
      if (tok.value === 'e') return Math.E;
      if (peek()?.type === 'op' && peek()!.value === '(') {
        consume();
        const args: number[] = [];
        if (!(peek()?.type === 'op' && peek()!.value === ')')) {
          args.push(parseAdd());
          while (peek()?.type === 'op' && peek()!.value === ',') {
            consume();
            args.push(parseAdd());
          }
        }
        if (peek()?.type !== 'op' || peek()!.value !== ')') throw new Error(`Missing ")" for ${tok.value}`);
        consume();
        const x = args[0] ?? 0;
        switch (tok.value) {
          case 'sin': return Math.sin(toRad(x));
          case 'cos': return Math.cos(toRad(x));
          case 'tan': return Math.tan(toRad(x));
          case 'asin': return fromRad(Math.asin(x));
          case 'acos': return fromRad(Math.acos(x));
          case 'atan': return fromRad(Math.atan(x));
          case 'sqrt': return Math.sqrt(x);
          case 'cbrt': return Math.cbrt(x);
          case 'abs': return Math.abs(x);
          case 'log': return Math.log10(x);
          case 'ln': return Math.log(x);
          case 'exp': return Math.exp(x);
          case 'floor': return Math.floor(x);
          case 'ceil': return Math.ceil(x);
          case 'round': return Math.round(x);
          case 'max': return Math.max(...args);
          case 'min': return Math.min(...args);
          case 'pow': return Math.pow(x, args[1] ?? 1);
          default: throw new Error(`Unknown function: ${tok.value}`);
        }
      }
      throw new Error(`Unknown identifier: ${tok.value}`);
    }
    throw new Error(`Unexpected token: ${tok.value}`);
  };

  const result = parseAdd();
  if (pos < tokens.length) throw new Error('Unexpected trailing tokens');
  return result;
}
