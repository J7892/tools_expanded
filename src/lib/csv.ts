export interface ParsedTable {
  headers: string[];
  rows: string[][];
  delimiter: string;
}

export function detectDelimiter(text: string): string {
  const firstLines = text.split(/\r?\n/).slice(0, 5).filter(Boolean);
  const candidates = [',', '\t', ';', '|'];
  let best = ',';
  let bestScore = -1;
  for (const delim of candidates) {
    const counts = firstLines.map((l) => l.split(delim).length - 1);
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    if (min > 0) {
      const score = min * 10 - (max - min);
      if (score > bestScore) {
        bestScore = score;
        best = delim;
      }
    }
  }
  return best;
}

/**
 * RFC-4180 compliant CSV/TSV parser supporting quoted fields, embedded commas, and newlines.
 */
export function parseCsv(input: string, delimiter?: string): ParsedTable {
  const cleaned = input.replace(/^\uFEFF/, '');
  const delim = delimiter ?? detectDelimiter(cleaned);
  const allRows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (cleaned[i + 1] === '\n') i++;
        row.push(field);
        allRows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        allRows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    allRows.push(row);
  }

  const nonEmpty = allRows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
  if (nonEmpty.length === 0) {
    return { headers: [], rows: [], delimiter: delim };
  }

  const colCount = Math.max(...nonEmpty.map((r) => r.length));
  const headers = Array.from({ length: colCount }, (_, idx) =>
    (nonEmpty[0][idx] ?? '').trim() || `Column ${idx + 1}`
  );
  const rows = nonEmpty.slice(1).map((r) =>
    Array.from({ length: colCount }, (_, idx) => r[idx] ?? '')
  );

  return { headers, rows, delimiter: delim };
}

function escapeCsvCell(val: string, delim: string): string {
  if (val.includes('"') || val.includes(delim) || val.includes('\n') || val.includes('\r')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function serializeCsv(headers: string[], rows: string[][], delimiter = ','): string {
  const lines = [
    headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
    ...rows.map((r) => r.map((c) => escapeCsvCell(c ?? '', delimiter)).join(delimiter)),
  ];
  return lines.join('\n');
}

export interface ColumnProfile {
  name: string;
  nonEmpty: number;
  missing: number;
  unique: number;
  inferredType: 'number' | 'boolean' | 'text';
  min?: number;
  max?: number;
  mean?: number;
}

export function profileTable(table: ParsedTable): ColumnProfile[] {
  return table.headers.map((name, colIdx) => {
    const values = table.rows.map((r) => (r[colIdx] ?? '').trim());
    const nonEmptyVals = values.filter((v) => v !== '');
    const missing = values.length - nonEmptyVals.length;
    const unique = new Set(nonEmptyVals).size;

    const nums = nonEmptyVals
      .map((v) => Number(v.replace(/,/g, '')))
      .filter((n) => Number.isFinite(n));
    const isNumeric = nonEmptyVals.length > 0 && nums.length === nonEmptyVals.length;
    const isBool =
      nonEmptyVals.length > 0 &&
      nonEmptyVals.every((v) => ['true', 'false', 'yes', 'no', '0', '1'].includes(v.toLowerCase()));

    if (isNumeric) {
      let min = Infinity;
      let max = -Infinity;
      let sum = 0;
      for (const n of nums) {
        if (n < min) min = n;
        if (n > max) max = n;
        sum += n;
      }
      return {
        name,
        nonEmpty: nonEmptyVals.length,
        missing,
        unique,
        inferredType: 'number',
        min,
        max,
        mean: sum / nums.length,
      };
    }

    return {
      name,
      nonEmpty: nonEmptyVals.length,
      missing,
      unique,
      inferredType: isBool ? 'boolean' : 'text',
    };
  });
}

export function csvToJsonObjects(table: ParsedTable, autoType = true): Record<string, unknown>[] {
  return table.rows.map((row) => {
    const obj: Record<string, unknown> = {};
    table.headers.forEach((h, i) => {
      const raw = row[i] ?? '';
      if (!autoType) {
        obj[h] = raw;
        return;
      }
      const trimmed = raw.trim();
      if (trimmed === '') obj[h] = null;
      else if (trimmed === 'true') obj[h] = true;
      else if (trimmed === 'false') obj[h] = false;
      else if (/^-?\d+(\.\d+)?$/.test(trimmed)) obj[h] = Number(trimmed);
      else obj[h] = raw;
    });
    return obj;
  });
}

export function jsonArrayToTable(data: unknown): ParsedTable {
  const arr = Array.isArray(data) ? data : [data];
  const headerSet = new Set<string>();
  const flatRows: Record<string, string>[] = arr.map((item) => {
    const flat: Record<string, string> = {};
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const walk = (obj: Record<string, unknown>, prefix = '') => {
        for (const [k, v] of Object.entries(obj)) {
          const key = prefix ? `${prefix}.${k}` : k;
          if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
            walk(v as Record<string, unknown>, key);
          } else {
            headerSet.add(key);
            flat[key] =
              v === null || v === undefined
                ? ''
                : typeof v === 'object'
                  ? JSON.stringify(v)
                  : String(v);
          }
        }
      };
      walk(item as Record<string, unknown>);
    } else {
      headerSet.add('value');
      flat.value = item === null || item === undefined ? '' : String(item);
    }
    return flat;
  });

  const headers = Array.from(headerSet);
  const rows = flatRows.map((r) => headers.map((h) => r[h] ?? ''));
  return { headers, rows, delimiter: ',' };
}
