/**
 * Zero-dependency WebAudio DSP & PCM WAV encoder + Radix-2 Cooley-Tukey FFT.
 */

export async function decodeAudioFile(file: Blob): Promise<AudioBuffer> {
  const ab = await file.arrayBuffer();
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  try {
    return await ctx.decodeAudioData(ab.slice(0));
  } finally {
    await ctx.close();
  }
}

export function encodeWavPcm(
  channels: Float32Array[],
  sampleRate: number,
  bitDepth: 16 | 24 = 16
): Uint8Array {
  const numChannels = channels.length;
  const numSamples = channels[0]?.length ?? 0;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const out = new Uint8Array(44 + dataSize);
  const view = new DataView(out.buffer);

  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) out[off + i] = s.charCodeAt(i);
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i] ?? 0));
      if (bitDepth === 16) {
        const val = sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff);
        view.setInt16(offset, val, true);
        offset += 2;
      } else {
        const val = sample < 0 ? Math.round(sample * 0x800000) : Math.round(sample * 0x7fffff);
        out[offset++] = val & 0xff;
        out[offset++] = (val >> 8) & 0xff;
        out[offset++] = (val >> 16) & 0xff;
      }
    }
  }
  return out;
}

export function extractChannels(buffer: AudioBuffer): Float32Array[] {
  return Array.from({ length: buffer.numberOfChannels }, (_, c) =>
    new Float32Array(buffer.getChannelData(c))
  );
}

export function trimAndFadeChannels(
  channels: Float32Array[],
  sampleRate: number,
  opts: {
    startSec: number;
    endSec: number;
    gain?: number;
    fadeInSec?: number;
    fadeOutSec?: number;
  }
): Float32Array[] {
  const totalLen = channels[0]?.length ?? 0;
  const sIdx = Math.max(0, Math.min(totalLen, Math.floor(opts.startSec * sampleRate)));
  const eIdx = Math.max(sIdx, Math.min(totalLen, Math.floor(opts.endSec * sampleRate)));
  const len = eIdx - sIdx;
  const gain = opts.gain ?? 1;
  const fiSamples = Math.min(len, Math.floor((opts.fadeInSec ?? 0) * sampleRate));
  const foSamples = Math.min(len, Math.floor((opts.fadeOutSec ?? 0) * sampleRate));

  return channels.map((ch) => {
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      let v = ch[sIdx + i] * gain;
      if (fiSamples > 0 && i < fiSamples) v *= i / fiSamples;
      if (foSamples > 0 && i >= len - foSamples) v *= (len - 1 - i) / foSamples;
      out[i] = Math.max(-1, Math.min(1, v));
    }
    return out;
  });
}

export function normalizeChannels(channels: Float32Array[], targetDb = -1): Float32Array[] {
  let peak = 0;
  for (const ch of channels) {
    for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > peak) peak = a;
    }
  }
  if (peak === 0) return channels.map((c) => new Float32Array(c));
  const targetLin = Math.pow(10, targetDb / 20);
  const scale = targetLin / peak;
  return channels.map((ch) => {
    const out = new Float32Array(ch.length);
    for (let i = 0; i < ch.length; i++) out[i] = Math.max(-1, Math.min(1, ch[i] * scale));
    return out;
  });
}

export function reverseChannels(channels: Float32Array[]): Float32Array[] {
  return channels.map((ch) => {
    const out = new Float32Array(ch.length);
    for (let i = 0; i < ch.length; i++) out[i] = ch[ch.length - 1 - i];
    return out;
  });
}

export function resampleLinear(channels: Float32Array[], rateRatio: number): Float32Array[] {
  const srcLen = channels[0]?.length ?? 0;
  const dstLen = Math.max(1, Math.floor(srcLen / rateRatio));
  return channels.map((ch) => {
    const out = new Float32Array(dstLen);
    for (let i = 0; i < dstLen; i++) {
      const pos = i * rateRatio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const a = ch[Math.min(srcLen - 1, idx)];
      const b = ch[Math.min(srcLen - 1, idx + 1)];
      out[i] = a + (b - a) * frac;
    }
    return out;
  });
}

export function trimSilenceChannels(channels: Float32Array[], thresholdDb = -40): Float32Array[] {
  const len = channels[0]?.length ?? 0;
  const thresh = Math.pow(10, thresholdDb / 20);
  let start = 0;
  let end = len - 1;
  const sampleMax = (i: number) => {
    let m = 0;
    for (const ch of channels) {
      const a = Math.abs(ch[i]);
      if (a > m) m = a;
    }
    return m;
  };
  while (start < len && sampleMax(start) < thresh) start++;
  while (end > start && sampleMax(end) < thresh) end--;
  if (start >= end) return channels.map(() => new Float32Array(1));
  return channels.map((ch) => ch.slice(start, end + 1));
}

export function joinAudioBuffers(
  items: Array<{ channels: Float32Array[]; sampleRate: number }>,
  opts: { gapSec: number; crossfadeSec: number }
): { channels: Float32Array[]; sampleRate: number } {
  if (items.length === 0) return { channels: [new Float32Array(0)], sampleRate: 44100 };
  const targetRate = items[0].sampleRate;
  const numCh = Math.max(...items.map((x) => x.channels.length));
  const normalized = items.map((item) => {
    const resampled =
      item.sampleRate === targetRate
        ? item.channels
        : resampleLinear(item.channels, item.sampleRate / targetRate);
    // Match channel count (upmix mono to stereo if needed)
    return Array.from({ length: numCh }, (_, c) => resampled[c] ?? resampled[0]);
  });

  const gapSamples = Math.max(0, Math.round(opts.gapSec * targetRate));
  const cfSamples = opts.gapSec > 0 ? 0 : Math.max(0, Math.round(opts.crossfadeSec * targetRate));

  let totalLen = 0;
  normalized.forEach((chs, idx) => {
    const l = chs[0].length;
    if (idx === 0) totalLen += l;
    else totalLen += Math.max(0, l + gapSamples - Math.min(cfSamples, l));
  });

  const out = Array.from({ length: numCh }, () => new Float32Array(totalLen));
  let cursor = 0;
  normalized.forEach((chs, idx) => {
    const len = chs[0].length;
    const overlap = idx === 0 ? 0 : Math.min(cfSamples, cursor, len);
    const startPos = idx === 0 ? 0 : cursor + gapSamples - overlap;

    for (let c = 0; c < numCh; c++) {
      for (let i = 0; i < len; i++) {
        const dstIdx = startPos + i;
        if (dstIdx >= totalLen) break;
        if (overlap > 0 && i < overlap) {
          const t = i / overlap;
          out[c][dstIdx] = out[c][dstIdx] * (1 - t) + chs[c][i] * t;
        } else {
          out[c][dstIdx] = chs[c][i];
        }
      }
    }
    cursor = startPos + len;
  });

  return { channels: out, sampleRate: targetRate };
}

/**
 * Pure-TS Radix-2 Cooley-Tukey FFT returning magnitude spectrum (length = N/2).
 */
export function fftMagnitudes(signal: Float32Array): Float32Array {
  const n = signal.length;
  const re = new Float32Array(n);
  const im = new Float32Array(n);
  // Hann window
  for (let i = 0; i < n; i++) {
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
    re[i] = signal[i] * w;
  }

  // Bit-reversal permutation
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let i = 0; i < n; i += size) {
      for (let k = 0; k < half; k++) {
        const angle = k * step;
        const wr = Math.cos(angle);
        const wi = Math.sin(angle);
        const tr = wr * re[i + k + half] - wi * im[i + k + half];
        const ti = wr * im[i + k + half] + wi * re[i + k + half];
        re[i + k + half] = re[i + k] - tr;
        im[i + k + half] = im[i + k] - ti;
        re[i + k] += tr;
        im[i + k] += ti;
      }
    }
  }

  const halfN = n >> 1;
  const mags = new Float32Array(halfN);
  for (let i = 0; i < halfN; i++) {
    mags[i] = Math.hypot(re[i], im[i]) / halfN;
  }
  return mags;
}

export function freqToNoteName(hz: number): string {
  if (!Number.isFinite(hz) || hz < 20) return '—';
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  const note = notes[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
}
