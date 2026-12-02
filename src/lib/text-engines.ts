export type TextCleanOp =
  | 'trim-lines'
  | 'remove-empty'
  | 'remove-duplicates'
  | 'sort-asc'
  | 'sort-desc'
  | 'sort-length'
  | 'reverse-lines'
  | 'shuffle-lines'
  | 'collapse-spaces'
  | 'strip-html'
  | 'strip-diacritics'
  | 'strip-punctuation'
  | 'extract-emails'
  | 'extract-urls'
  | 'extract-numbers'
  | 'join-lines';

export function applyTextClean(input: string, op: TextCleanOp, joiner = ', '): string {
  const lines = input.split(/\r?\n/);
  switch (op) {
    case 'trim-lines':
      return lines.map((l) => l.trim()).join('\n');
    case 'remove-empty':
      return lines.filter((l) => l.trim().length > 0).join('\n');
    case 'remove-duplicates': {
      const seen = new Set<string>();
      return lines.filter((l) => (seen.has(l) ? false : (seen.add(l), true))).join('\n');
    }
    case 'sort-asc':
      return [...lines].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join('\n');
    case 'sort-desc':
      return [...lines].sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).join('\n');
    case 'sort-length':
      return [...lines].sort((a, b) => a.length - b.length || a.localeCompare(b)).join('\n');
    case 'reverse-lines':
      return [...lines].reverse().join('\n');
    case 'shuffle-lines': {
      const copy = [...lines];
      const rand = new Uint32Array(copy.length);
      crypto.getRandomValues(rand);
      for (let i = copy.length - 1; i > 0; i--) {
        const j = rand[i] % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.join('\n');
    }
    case 'collapse-spaces':
      return lines.map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n');
    case 'strip-html':
      return input.replace(/<[^>]*>/g, '');
    case 'strip-diacritics':
      return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    case 'strip-punctuation':
      return input.replace(/[^\p{L}\p{N}\s]/gu, '');
    case 'extract-emails': {
      const matches = input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
      return Array.from(new Set(matches)).join('\n');
    }
    case 'extract-urls': {
      const matches = input.match(/https?:\/\/[^\s"'<>()]+/g) ?? [];
      return Array.from(new Set(matches)).join('\n');
    }
    case 'extract-numbers': {
      const matches = input.match(/-?\d+(?:\.\d+)?/g) ?? [];
      return matches.join('\n');
    }
    case 'join-lines':
      return lines
        .map((l) => l.trim())
        .filter(Boolean)
        .join(joiner);
  }
}

export type CaseKind =
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab'
  | 'constant'
  | 'dot'
  | 'path'
  | 'title'
  | 'sentence'
  | 'upper'
  | 'lower'
  | 'toggle';

function splitWords(line: string): string[] {
  return line
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_\-./\\]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : '');

export function convertCase(input: string, kind: CaseKind): string {
  return input
    .split(/\r?\n/)
    .map((line) => {
      if (!line.trim()) return line;
      switch (kind) {
        case 'upper':
          return line.toUpperCase();
        case 'lower':
          return line.toLowerCase();
        case 'toggle':
          return Array.from(line)
            .map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
            .join('');
        case 'sentence':
          return line
            .toLowerCase()
            .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
        case 'title':
          return line.replace(/\b\w+/g, (w) => cap(w));
        default: {
          const words = splitWords(line);
          if (words.length === 0) return '';
          if (kind === 'camel') return words[0].toLowerCase() + words.slice(1).map(cap).join('');
          if (kind === 'pascal') return words.map(cap).join('');
          if (kind === 'snake') return words.map((w) => w.toLowerCase()).join('_');
          if (kind === 'kebab') return words.map((w) => w.toLowerCase()).join('-');
          if (kind === 'constant') return words.map((w) => w.toUpperCase()).join('_');
          if (kind === 'dot') return words.map((w) => w.toLowerCase()).join('.');
          if (kind === 'path') return words.map((w) => w.toLowerCase()).join('/');
          return line;
        }
      }
    })
    .join('\n');
}

export interface TextAnalysis {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  uniqueWords: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  bytes: number;
  readingTimeSec: number;
  speakingTimeSec: number;
  topWords: Array<{ word: string; count: number }>;
}

export function analyzeText(input: string): TextAnalysis {
  const trimmed = input.trim();
  const wordMatches = trimmed ? trimmed.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [] : [];
  const freq = new Map<string, number>();
  for (const w of wordMatches) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  const topWords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([word, count]) => ({ word, count }));

  const sentences = trimmed
    ? trimmed.split(/[.!?]+(?:\s+|$)/).filter((s) => s.trim().length > 0).length
    : 0;
  const paragraphs = trimmed ? trimmed.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0).length : 0;
  const lines = input.length === 0 ? 0 : input.split(/\r?\n/).length;

  return {
    characters: input.length,
    charactersNoSpaces: input.replace(/\s/g, '').length,
    words: wordMatches.length,
    uniqueWords: freq.size,
    sentences,
    paragraphs,
    lines,
    bytes: new TextEncoder().encode(input).length,
    readingTimeSec: Math.ceil((wordMatches.length / 225) * 60),
    speakingTimeSec: Math.ceil((wordMatches.length / 135) * 60),
    topWords,
  };
}
