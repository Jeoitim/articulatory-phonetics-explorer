// Short-time Fourier transform for the 16 kHz mono display buffer.
export const displayRate = 16000;
const size = 256,
  windowSamples = 128;
const cos = Float64Array.from({ length: size / 2 }, (_, i) =>
  Math.cos((-2 * Math.PI * i) / size),
);
const sin = Float64Array.from({ length: size / 2 }, (_, i) =>
  Math.sin((-2 * Math.PI * i) / size),
);
const hann = Float64Array.from(
  { length: windowSamples },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (windowSamples - 1)),
);
function fft(re: Float64Array, im: Float64Array) {
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const x = re[i]!;
      re[i] = re[j]!;
      re[j] = x;
    }
  }
  for (let span = 2; span <= size; span *= 2) {
    for (let i = 0; i < size; i += span)
      for (let j = 0; j < span / 2; j++) {
        const a = i + j,
          b = a + span / 2,
          k = (j * size) / span;
        const x = cos[k]! * re[b]! - sin[k]! * im[b]!,
          y = sin[k]! * re[b]! + cos[k]! * im[b]!;
        re[b] = re[a]! - x;
        im[b] = im[a]! - y;
        re[a] += x;
        im[a] += y;
      }
  }
}
export function spectrogram(samples: Float32Array, width = 480) {
  const bins = size / 2,
    db = new Float32Array(width * bins),
    peaks = new Float32Array(width);
  const re = new Float64Array(size),
    im = new Float64Array(size);
  let max = -Infinity;
  for (let x = 0; x < width; x++) {
    const start = Math.floor((x * samples.length) / width),
      end = Math.floor(((x + 1) * samples.length) / width);
    for (let i = start; i < end; i++)
      peaks[x] = Math.max(peaks[x]!, Math.abs(samples[i]!));
    re.fill(0);
    im.fill(0);
    const offset = Math.round((start + end) / 2) - windowSamples / 2;
    for (let i = 0; i < windowSamples; i++) {
      const k = offset + i;
      re[i] = ((samples[k] ?? 0) - 0.96 * (samples[k - 1] ?? 0)) * hann[i]!;
    }
    fft(re, im);
    for (let y = 0; y < bins; y++) {
      const v = 10 * Math.log10(1e-14 + re[y]! ** 2 + im[y]! ** 2);
      db[x * bins + y] = v;
      max = Math.max(max, v);
    }
  }
  return { bins, width, db, peaks, max: Math.max(-70, max) };
}
