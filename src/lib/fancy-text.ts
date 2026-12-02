function mapRanges(
  text: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
  overrides: Record<string, string> = {}
): string {
  return Array.from(text)
    .map((ch) => {
      if (overrides[ch]) return overrides[ch];
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      if (digitStart !== undefined && code >= 48 && code <= 57) {
        return String.fromCodePoint(digitStart + (code - 48));
      }
      return ch;
    })
    .join('');
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
  j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
  s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ',
};

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ',
  j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ',
  s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
  A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I',
  J: 'ſ', K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Q', R: 'ᴚ',
  S: 'S', T: '┴', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
  '!': '¡', '?': '¿', '.': '˙', ',': "'", '(': ')', ')': '(', '[': ']', ']': '[',
};

export interface FancyStyle {
  id: string;
  label: string;
  transform: (text: string) => string;
}

export const FANCY_STYLES: FancyStyle[] = [
  { id: 'bold', label: 'Bold Sans', transform: (t) => mapRanges(t, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: 'italic', label: 'Italic Sans', transform: (t) => mapRanges(t, 0x1d608, 0x1d622) },
  { id: 'bold-italic', label: 'Bold Italic', transform: (t) => mapRanges(t, 0x1d63c, 0x1d656) },
  { id: 'serif-bold', label: 'Bold Serif', transform: (t) => mapRanges(t, 0x1d400, 0x1d41a, 0x1d7ce) },
  { id: 'monospace', label: 'Monospace', transform: (t) => mapRanges(t, 0x1d670, 0x1d68a, 0x1d7f6) },
  {
    id: 'script',
    label: 'Cursive / Script',
    transform: (t) =>
      mapRanges(t, 0x1d4d0, 0x1d4ea),
  },
  {
    id: 'double-struck',
    label: 'Double-Struck',
    transform: (t) =>
      mapRanges(t, 0x1d538, 0x1d552, 0x1d7d8, {
        C: 'ℂ',
        H: 'ℍ',
        N: 'ℕ',
        P: 'ℙ',
        Q: 'ℚ',
        R: 'ℝ',
        Z: 'ℤ',
      }),
  },
  {
    id: 'fraktur',
    label: 'Fraktur / Gothic',
    transform: (t) => mapRanges(t, 0x1d56c, 0x1d586),
  },
  {
    id: 'small-caps',
    label: 'Small Caps',
    transform: (t) => Array.from(t).map((c) => SMALL_CAPS_MAP[c] ?? c).join(''),
  },
  {
    id: 'strikethrough',
    label: 'Strikethrough',
    transform: (t) => Array.from(t).map((c) => (c === '\n' ? c : c + '\u0336')).join(''),
  },
  {
    id: 'underline',
    label: 'Underline',
    transform: (t) => Array.from(t).map((c) => (c === '\n' ? c : c + '\u0332')).join(''),
  },
  {
    id: 'upside-down',
    label: 'Upside Down',
    transform: (t) =>
      Array.from(t)
        .reverse()
        .map((c) => UPSIDE_DOWN_MAP[c] ?? c)
        .join(''),
  },
  {
    id: 'fullwidth',
    label: 'Fullwidth (Vaporwave)',
    transform: (t) =>
      Array.from(t)
        .map((c) => {
          const code = c.charCodeAt(0);
          if (code === 32) return '\u3000';
          if (code >= 33 && code <= 126) return String.fromCharCode(code + 0xfee0);
          return c;
        })
        .join(''),
  },
];
