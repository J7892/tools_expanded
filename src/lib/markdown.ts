export function slugify(
  input: string,
  opts: { separator?: string; lowercase?: boolean; maxLength?: number } = {}
): string {
  const sep = opts.separator ?? '-';
  const escapedSep = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let out = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, sep)
    .replace(new RegExp(`^${escapedSep}+|${escapedSep}+$`, 'g'), '');
  if (opts.lowercase !== false) out = out.toLowerCase();
  if (opts.maxLength && opts.maxLength > 0 && out.length > opts.maxLength) {
    out = out.slice(0, opts.maxLength).replace(new RegExp(`${escapedSep}+$`, 'g'), '');
  }
  return out;
}

export interface MarkdownHeading {
  level: number;
  text: string;
  slug: string;
}

export function extractMarkdownToc(md: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const counts = new Map<string, number>();
  let inFence = false;
  for (const line of md.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (m) {
      const text = m[2].replace(/[*_`~[\]]/g, '').trim();
      const base = slugify(text) || 'section';
      const seen = counts.get(base) ?? 0;
      counts.set(base, seen + 1);
      headings.push({
        level: m[1].length,
        text,
        slug: seen === 0 ? base : `${base}-${seen}`,
      });
    }
  }
  return headings;
}

export function htmlToMarkdownBasic(html: string): string {
  // Deterministic client-side HTML -> Markdown conversion for common document markup
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent ?? '').replace(/\s+/g, ' ');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = () => Array.from(el.childNodes).map(walk).join('');

    switch (tag) {
      case 'h1':
        return `\n# ${inner().trim()}\n\n`;
      case 'h2':
        return `\n## ${inner().trim()}\n\n`;
      case 'h3':
        return `\n### ${inner().trim()}\n\n`;
      case 'h4':
        return `\n#### ${inner().trim()}\n\n`;
      case 'h5':
        return `\n##### ${inner().trim()}\n\n`;
      case 'h6':
        return `\n###### ${inner().trim()}\n\n`;
      case 'p':
        return `${inner().trim()}\n\n`;
      case 'br':
        return '  \n';
      case 'hr':
        return '\n---\n\n';
      case 'strong':
      case 'b':
        return `**${inner().trim()}**`;
      case 'em':
      case 'i':
        return `*${inner().trim()}*`;
      case 'del':
      case 's':
        return `~~${inner().trim()}~~`;
      case 'code':
        return el.parentElement?.tagName.toLowerCase() === 'pre'
          ? el.textContent ?? ''
          : `\`${(el.textContent ?? '').trim()}\``;
      case 'pre':
        return `\n\`\`\`\n${(el.textContent ?? '').trimEnd()}\n\`\`\`\n\n`;
      case 'blockquote':
        return (
          '\n' +
          inner()
            .trim()
            .split('\n')
            .map((l) => `> ${l}`)
            .join('\n') +
          '\n\n'
        );
      case 'a': {
        const href = el.getAttribute('href') ?? '';
        const text = inner().trim() || href;
        return href ? `[${text}](${href})` : text;
      }
      case 'img': {
        const alt = el.getAttribute('alt') ?? '';
        const src = el.getAttribute('src') ?? '';
        return src ? `![${alt}](${src})` : '';
      }
      case 'ul':
        return (
          '\n' +
          Array.from(el.children)
            .map((li) => `- ${walk(li).trim()}`)
            .join('\n') +
          '\n\n'
        );
      case 'ol':
        return (
          '\n' +
          Array.from(el.children)
            .map((li, i) => `${i + 1}. ${walk(li).trim()}`)
            .join('\n') +
          '\n\n'
        );
      case 'script':
      case 'style':
        return '';
      default:
        return inner();
    }
  };

  return walk(doc.body)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
