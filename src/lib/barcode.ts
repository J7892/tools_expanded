/**
 * Zero-dependency 1D Barcode bit-pattern encoders (Code 39, EAN-13, Code 128B) -> crisp SVG.
 */

const CODE39_MAP: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw',
  C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn',
  G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww',
  O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn',
  S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw',
  W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', $: 'nwnwnwnnn',
  '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn',
};

const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const EAN_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

// Code 128 patterns (indices 0..106)
const CODE128_PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
  '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
  '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
  '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
  '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
  '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
  '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
  '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
  '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
  '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
  '114131','311141','411131','211412','211214','211232','2331112',
];

export type BarcodeFormat = 'code128' | 'code39' | 'ean13';

export function computeEan13CheckDigit(digits12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = Number(digits12[i]);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeBarcodeBits(
  input: string,
  format: BarcodeFormat
): { bits: string; label: string } {
  if (format === 'code39') {
    const clean = input.toUpperCase().replace(/[^0-9A-Z\- .$/+%]/g, '');
    if (!clean) throw new Error('Enter alphanumeric characters for Code 39.');
    const full = `*${clean}*`;
    let bits = '';
    for (let c = 0; c < full.length; c++) {
      const pat = CODE39_MAP[full[c]];
      for (let i = 0; i < pat.length; i++) {
        const isBar = i % 2 === 0;
        const w = pat[i] === 'w' ? 3 : 1;
        bits += (isBar ? '1' : '0').repeat(w);
      }
      if (c < full.length - 1) bits += '0';
    }
    return { bits, label: clean };
  }

  if (format === 'ean13') {
    const digits = input.replace(/\D/g, '');
    if (digits.length < 12 || digits.length > 13) {
      throw new Error('EAN-13 requires 12 digits (check digit auto-computed) or 13 digits.');
    }
    const base12 = digits.slice(0, 12);
    const check = computeEan13CheckDigit(base12);
    const full13 = base12 + String(check);
    const parity = EAN_PARITY[Number(full13[0])];
    let bits = '101';
    for (let i = 1; i <= 6; i++) {
      const d = Number(full13[i]);
      bits += parity[i - 1] === 'L' ? EAN_L[d] : EAN_G[d];
    }
    bits += '01010';
    for (let i = 7; i <= 12; i++) {
      bits += EAN_R[Number(full13[i])];
    }
    bits += '101';
    return { bits, label: full13 };
  }

  // Code 128B (printable ASCII 32..126)
  const clean = input.replace(/[^\x20-\x7e]/g, '');
  if (!clean) throw new Error('Enter printable ASCII characters for Code 128.');
  const codes: number[] = [104]; // Start B
  let checksum = 104;
  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop

  let bits = '';
  for (const code of codes) {
    const pat = CODE128_PATTERNS[code];
    for (let i = 0; i < pat.length; i++) {
      const isBar = i % 2 === 0;
      bits += (isBar ? '1' : '0').repeat(Number(pat[i]));
    }
  }
  return { bits, label: clean };
}

export function renderBarcodeSvg(
  bits: string,
  label: string,
  opts: { barWidth?: number; height?: number; showText?: boolean; fg?: string; bg?: string } = {}
): string {
  const bw = opts.barWidth ?? 2;
  const h = opts.height ?? 90;
  const quiet = bw * 10;
  const textH = opts.showText === false ? 0 : 22;
  const totalW = bits.length * bw + quiet * 2;
  const totalH = h + textH + 16;
  const fg = opts.fg ?? '#0f172a';
  const bg = opts.bg ?? '#ffffff';

  const rects: string[] = [];
  let i = 0;
  while (i < bits.length) {
    if (bits[i] === '1') {
      let run = 1;
      while (i + run < bits.length && bits[i + run] === '1') run++;
      rects.push(`<rect x="${quiet + i * bw}" y="8" width="${run * bw}" height="${h}" fill="${fg}"/>`);
      i += run;
    } else {
      i++;
    }
  }

  const safeLbl = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const textEl =
    opts.showText === false
      ? ''
      : `<text x="${totalW / 2}" y="${h + 24}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" fill="${fg}">${safeLbl}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}"><rect width="100%" height="100%" fill="${bg}"/>${rects.join('')}${textEl}</svg>`;
}
