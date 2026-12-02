import type { ParsedTable } from './csv';

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function tableToMarkdown(table: ParsedTable): string {
  if (table.headers.length === 0) return '';
  const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const head = `| ${table.headers.map(esc).join(' | ')} |`;
  const sep = `| ${table.headers.map(() => '---').join(' | ')} |`;
  const body = table.rows.map((r) => `| ${r.map((c) => esc(c ?? '')).join(' | ')} |`);
  return [head, sep, ...body].join('\n');
}

export function tableToHtml(table: ParsedTable): string {
  if (table.headers.length === 0) return '';
  const ths = table.headers.map((h) => `      <th>${escHtml(h)}</th>`).join('\n');
  const trs = table.rows
    .map(
      (r) =>
        `    <tr>\n${r.map((c) => `      <td>${escHtml(c ?? '')}</td>`).join('\n')}\n    </tr>`
    )
    .join('\n');
  return `<table>\n  <thead>\n    <tr>\n${ths}\n    </tr>\n  </thead>\n  <tbody>\n${trs}\n  </tbody>\n</table>`;
}

export function tableToSqlInsert(table: ParsedTable, tableName = 'my_table'): string {
  if (table.headers.length === 0) return '';
  const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, '_') || 'my_table';
  const cols = table.headers
    .map((h) => `"${h.replace(/"/g, '""')}"`)
    .join(', ');

  const formatVal = (raw: string): string => {
    const t = raw.trim();
    if (t === '' || t.toLowerCase() === 'null') return 'NULL';
    if (t === 'true' || t === 'false') return t.toUpperCase();
    if (/^-?\d+(\.\d+)?$/.test(t)) return t;
    return `'${raw.replace(/'/g, "''")}'`;
  };

  return table.rows
    .map((r) => `INSERT INTO "${safeTable}" (${cols}) VALUES (${r.map(formatVal).join(', ')});`)
    .join('\n');
}

export function tableToYaml(table: ParsedTable): string {
  if (table.headers.length === 0) return '';
  const fmtVal = (v: string): string => {
    const t = v.trim();
    if (t === '') return 'null';
    if (t === 'true' || t === 'false' || /^-?\d+(\.\d+)?$/.test(t)) return t;
    if (/[:#\n\r"{}[\],&*?|<>=!%@`]|^\s|\s$/.test(v)) {
      return JSON.stringify(v);
    }
    return v;
  };
  return table.rows
    .map((row) =>
      table.headers
        .map((h, idx) => `${idx === 0 ? '- ' : '  '}${h}: ${fmtVal(row[idx] ?? '')}`)
        .join('\n')
    )
    .join('\n');
}
