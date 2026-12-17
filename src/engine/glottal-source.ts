import {
  constrainPhonation,
  phonationControlFrame,
  type PhonationControls,
} from './phonation';

const tau = 2 * Math.PI;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

// Rosenberg-style glottal flow. The opening and closing limbs have different
// durations. Align the instant of closure across all shapes for crossfading.
export function flowPulse(phase: number, open: number, skew: number) {
  const t = (phase - 1 + open) / open;
  if (t <= 0 || t >= 1) return 0;
  return t < skew
    ? (1 - Math.cos((Math.PI * t) / skew)) / 2
    : Math.cos(((Math.PI / 2) * (t - skew)) / (1 - skew));
}

// Use the derivative of flow (lip radiation) with a soft spectral roll-off.
// A table spans two cycles so the last shape can alternate pulse timing and
// strength. The other shapes have only even bins and repeat at nominal F0.
function table(open: number, skew: number, corner: number, paired = false) {
  const real = new Float32Array(145),
    imag = new Float32Array(145);
  const size = 1024;
  const samples = Float64Array.from({ length: size }, (_, n) => {
    const phase = (n * 2) / size;
    return paired && phase < 1
      ? 0.48 * flowPulse(phase + 0.115, open, skew)
      : flowPulse(phase % 1, open, skew);
  });
  for (let k = paired ? 1 : 2; k < real.length; k += paired ? 1 : 2) {
    let cos = 0,
      sin = 0;
    const w = (tau * k) / size;
    for (let n = 0; n < size; n++) {
      cos += samples[n]! * Math.cos(w * n);
      sin += samples[n]! * Math.sin(w * n);
    }
    const scale = (tau * k) / size / Math.hypot(1, k / (2 * corner));
    real[k] = sin * scale;
    imag[k] = -cos * scale;
  }
  return { real, imag };
}

export const pulses = [
  table(0.84, 0.52, 3.5),
  table(0.71, 0.59, 9),
  table(0.59, 0.67, 24),
  table(0.47, 0.7, 31),
  table(0.36, 0.74, 36),
  table(0.38, 0.68, 19, true),
];

export function glottalSource(input: PhonationControls) {
  const p = constrainPhonation(input);
  const { vibration, turbulence } = phonationControlFrame(p, 0.25);
  // Teaching mappings. Keep F0 independent so timbre can be compared at
  // fixed pitch. Thinner edges have a softer closure and less pulse energy.
  const position =
    4 *
    clamp(
      0.5 +
        1.32 * (p.adduction - 0.6) +
        0.32 * (p.tension - 0.5) -
        0.53 * p.edgeOnly -
        0.21 * p.posteriorOpening,
    );
  const paired = p.irregularity * (1 - 0.45 * p.edgeOnly);
  const weights = pulses.map((_, i) =>
    i === 5 ? paired : (1 - paired) * Math.max(0, 1 - Math.abs(i - position)),
  );
  const tone =
    vibration * (1 - 0.22 * p.edgeOnly) * Math.min(1, p.drive / 0.65);
  const noise = turbulence * Math.sqrt(p.drive) * (0.86 - 0.52 * vibration);
  return {
    weights,
    tone,
    noise,
    jitter: 7 + 70 * p.irregularity,
    shimmer: 0.045 + 0.27 * p.irregularity,
  };
}

export type GlottalSource = ReturnType<typeof glottalSource>;
export function partial(source: GlottalSource, bin: number) {
  let re = 0,
    im = 0;
  pulses.forEach((p, i) => {
    re += p.real[bin]! * source.weights[i]!;
    im += p.imag[bin]! * source.weights[i]!;
  });
  return Math.hypot(re, im);
}
