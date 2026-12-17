import {
  glottalSource,
  pulses,
  partial,
  type GlottalSource,
} from './glottal-source';
import { phonationPresets, type PhonationControls } from './phonation';
import { useEffect, useRef, useState } from 'react';
import type { Vowel } from '../data/vowels';
import { focusMedia } from './media-clock';

export type Formants = [number, number, number];
export const bandwidths = [75, 105, 145, 235, 360];
const shelfFrequencies = [2550, 3500, 4150];
// Independent teaching targets. Rows: close to open. Columns: front, central, back.
const spread: Formants[][] = [
  [
    [255, 2490, 3260],
    [275, 1860, 2600],
    [300, 1150, 2650],
  ],
  [
    [350, 2380, 2920],
    [450, 1560, 2520],
    [405, 1250, 2580],
  ],
  [
    [575, 1920, 2690],
    [610, 1480, 2570],
    [635, 1220, 2500],
  ],
  [
    [825, 1460, 2660],
    [735, 1290, 2540],
    [730, 1090, 2440],
  ],
];
const rounded: Formants[][] = [
  [
    [245, 1980, 2420],
    [265, 1240, 2350],
    [280, 720, 2330],
  ],
  [
    [335, 1550, 2320],
    [395, 1060, 2340],
    [380, 675, 2550],
  ],
  [
    [545, 1490, 2400],
    [535, 1070, 2400],
    [535, 740, 2480],
  ],
  [
    [690, 1270, 2310],
    [665, 1060, 2380],
    [620, 850, 2430],
  ],
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function vowelTargets(
  v: Pick<Vowel, 'height' | 'backness' | 'rounding' | 'apical'>,
): Formants {
  const y = 3 * v.height,
    x = 2 * v.backness;
  const i = Math.min(2, Math.floor(y)),
    j = Math.min(1, Math.floor(x));
  function at(grid: Formants[][], k: number) {
    const row = (r: number) =>
      mix(grid[r]![j]![k]!, grid[r]![j + 1]![k]!, x - j);
    return mix(row(i), row(i + 1), y - i);
  }
  if (v.apical) {
    const r = v.rounding;
    return v.apical === 'front'
      ? [320, 1680 - 210 * r, 2700 - 250 * r]
      : [355, 1430 - 180 * r, 1950 - 150 * r];
  }
  return [0, 1, 2].map((k) =>
    Math.round(mix(at(spread, k), at(rounded, k), v.rounding)),
  ) as Formants;
}

// Five oral resonances, plus broad compensation for the spectral tilt
// of a finite cascade. Keep the two upper poles away from manual F3.
// The shelves follow the resonators so intermediate signals stay bounded.
export function tractModel([f1, f2, f3]: Formants) {
  const f4 = Math.max(f3 + 415, 3500 + 0.2 * (f3 - 2500));
  const f5 = Math.max(f4 + 850, 4620 + 0.16 * (f3 - 2500));
  const open = Math.max(0, Math.min(1, (f1 - 360) / 420));
  const crowd = Math.max(0, 1 - (f3 - f2) / 500);
  return {
    poles: [f1, f2, f3, f4, f5],
    gains: [16 - 5 * open - 3 * crowd, 18, 18],
  };
}

// Web Audio lowpass Q uses dB. For a high shelf with slope S=1, the
// squared response reduces to a ratio of fourth-order polynomials.
export function tractResponse(formants: Formants, rate = 48000) {
  const { poles, gains } = tractModel(formants);
  const resonators = poles.map((f, k) => {
    const w0 = (2 * Math.PI * f) / rate;
    return {
      c: Math.cos(w0),
      alpha: (Math.sin(w0) * bandwidths[k]!) / (2 * f),
    };
  });
  const correction = shelfFrequencies.map((f, i) => ({
    t: Math.tan((Math.PI * f) / rate),
    g: 10 ** (gains[i]! / 20),
  }));
  return (hz: number) => {
    const w = (2 * Math.PI * hz) / rate,
      c = Math.cos(w),
      s = Math.sin(w),
      t = Math.tan(w / 2);
    let power = 1;
    for (const r of resonators) {
      const num = ((1 - r.c) * (1 + c)) / 2;
      power *= (num * num) / ((c - r.c) ** 2 + (r.alpha * s) ** 2);
    }
    for (const { t: cut, g } of correction) {
      const ratio = (t / cut) ** 4;
      power *= (1 + ratio * g) / (1 + ratio / g);
    }
    return 10 * Math.log10(Math.max(power, 1e-18));
  };
}
export function responseDb(hz: number, formants: Formants, rate = 48000) {
  return tractResponse(formants, rate)(hz);
}

// Steady periodic component before compression. Use the same Fourier tables
// as the oscillator bank, including half-frequency bins for irregular pulses.
export function voiceSpectrum(
  f0: number,
  f: Formants,
  rate: number,
  source: GlottalSource,
) {
  const lines: { hz: number; db: number }[] = [];
  if (!source.tone) return lines;
  const response = tractResponse(f, rate);
  for (let k = 1; k < pulses[0]!.real.length && (k * f0) / 2 <= 5000; k++) {
    const amp = partial(source, k);
    if (amp < 1e-6) continue;
    const hz = (k * f0) / 2;
    lines.push({ hz, db: 20 * Math.log10(amp) + response(hz) });
  }
  return lines;
}

// Estimate the RMS response to unit white noise after the aspiration
// high-pass (Butterworth) and the same five resonances as the voiced source.
function noiseResponse(f: Formants, rate: number) {
  const response = tractResponse(f, rate);
  let power = 0;
  for (let hz = 10; hz < 6000; hz += 20) {
    const ratio =
      Math.tan((Math.PI * 500) / rate) / Math.tan((Math.PI * hz) / rate);
    power += 10 ** (response(hz) / 10) / (1 + ratio ** 4);
  }
  return Math.sqrt((power * 40) / (3 * rate));
}

export const previewSeconds = 2;
export interface VoiceMonitor {
  analyser: AnalyserNode;
  started: number;
  until: number;
}
export function makeVoice(ctx: BaseAudioContext, onFinish?: () => void) {
  const filters = bandwidths.map(() => ctx.createBiquadFilter());
  const shelves = shelfFrequencies.map((freq) => {
    const node = ctx.createBiquadFilter();
    node.type = 'highshelf';
    node.frequency.value = freq;
    return node;
  });
  const envelope = ctx.createGain();
  envelope.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -15;
  limiter.knee.value = 8;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.12;

  const sources: AudioScheduledSourceNode[] = [];
  function randomLoop(rate: number) {
    const buf = ctx.createBuffer(1, Math.round(rate * 2.73), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const node = ctx.createBufferSource();
    node.buffer = buf;
    node.loop = true;
    node.playbackRate.value = rate / ctx.sampleRate;
    sources.push(node);
    return node;
  }
  // Air noise passes through the same tract but is strongest during
  // glottal opening. Whisper remains unmodulated even with a nominal F0.
  const air = ctx.createGain();
  const gate = ctx.createGain();
  const phase = ctx.createOscillator();
  const depth = ctx.createGain();
  phase.connect(depth).connect(gate.gain);
  sources.push(phase);
  const high = ctx.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 500;
  high.Q.value = 20 * Math.log10(Math.SQRT1_2);
  randomLoop(ctx.sampleRate)
    .connect(high)
    .connect(gate)
    .connect(air)
    .connect(filters[0]!);

  const jitter = ctx.createGain(),
    shimmer = ctx.createGain(),
    voiced = ctx.createGain();
  randomLoop(51).connect(jitter);
  randomLoop(38).connect(shimmer).connect(voiced.gain);
  voiced.connect(filters[0]!);
  // One shared detune signal keeps the double-period pulse tables and
  // the aspiration gate phase locked, including during live pitch edits.
  const contour = ctx.createConstantSource();
  const drift = ctx.createGain();
  const breath = ctx.createGain();
  const color = ctx.createConstantSource();
  const movement = ctx.createGain();
  const pitch = ctx.createGain();
  randomLoop(4.2).connect(drift).connect(pitch);
  randomLoop(5.7).connect(breath).connect(voiced.gain);
  contour.connect(movement).connect(pitch);
  color.connect(shelves[0]!.gain);
  jitter.connect(pitch);
  pitch.connect(phase.detune);
  sources.push(contour, color);
  const bank = pulses.map(({ real, imag }) => {
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(
      ctx.createPeriodicWave(real, imag, { disableNormalization: true }),
    );
    const level = ctx.createGain();
    osc.connect(level).connect(voiced);
    pitch.connect(osc.detune);
    sources.push(osc);
    return { osc, level };
  });
  const chain = [...filters, ...shelves];
  chain.forEach((node, i) => node.connect(chain[i + 1] ?? envelope));
  envelope.connect(limiter);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 32768;
  limiter.connect(analyser).connect(ctx.destination);
  const monitor: VoiceMonitor = { analyser, started: 0, until: 0 };
  let stopped = false;
  sources[0]!.onended = () => {
    stopped = true;
    onFinish?.();
  };

  // Schedule on the audio clock. A backgrounded tab must never sustain a
  // note indefinitely. New targets extend the same note without re-attacking.
  function extend(now: number, initial: boolean, natural: boolean) {
    const end = now + previewSeconds;
    monitor.until = end;
    // Do not retrigger the onset when a vowel is dragged. Only renew
    // the release, gently returning from any fade already in progress.
    const level = envelope.gain;
    level.cancelScheduledValues(now);
    level.setTargetAtTime(1, now, initial ? 0.036 : 0.045);
    if (natural) level.setTargetAtTime(0.85, now + 0.24, 0.74);
    level.setTargetAtTime(
      0,
      end - (natural ? 0.265 : 0.13),
      natural ? 0.048 : 0.021,
    );
    const cents = contour.offset;
    cents.cancelScheduledValues(now);
    if (initial) {
      cents.setValueAtTime(38, now);
      cents.setTargetAtTime(109, now, 0.052);
      cents.setTargetAtTime(18, now + 0.13, 0.32);
    } else cents.setTargetAtTime(0, now, 0.11);
    cents.setTargetAtTime(-68, now + 0.66, 0.58);
    cents.setTargetAtTime(-214, end - 0.38, 0.185);
    // Slightly softer closure at onset and as breath pressure falls.
    color.offset.cancelScheduledValues(now);
    if (initial) color.offset.setValueAtTime(natural ? -5 : 0, now);
    color.offset.setTargetAtTime(0, now, 0.075);
    if (natural) color.offset.setTargetAtTime(-5, end - 0.38, 0.15);
    sources.forEach((s) => s.stop(end));
  }

  function tune(
    f0: number,
    formants: Formants,
    controls = phonationPresets.modal.controls,
    natural = true,
    initial = false,
  ) {
    const now = ctx.currentTime;
    if (stopped || (!initial && now >= monitor.until)) return;
    if (!initial) extend(now, false, natural);
    function smooth(p: AudioParam, value: number) {
      if (initial) p.setValueAtTime(value, now);
      else p.setTargetAtTime(value, now, 0.023);
    }
    const model = glottalSource(controls);
    const energy = voiceSpectrum(f0, formants, ctx.sampleRate, model).reduce(
      (sum, line) => sum + 10 ** (line.db / 10) / 2,
      0,
    );
    const gain = (0.05 * model.tone) / Math.sqrt(Math.max(0.3, energy));
    smooth(jitter.gain, natural ? model.jitter : 70 * controls.irregularity);
    smooth(
      shimmer.gain,
      natural ? model.shimmer : 0.27 * controls.irregularity,
    );
    smooth(phase.frequency, f0);
    smooth(depth.gain, -0.63 * model.tone);
    smooth(movement.gain, natural ? 1 : 0);
    smooth(drift.gain, natural ? 16 : 0);
    smooth(breath.gain, natural ? 0.076 : 0);
    const aspiration = Math.hypot(
      model.noise,
      natural ? 0.021 * model.tone : 0,
    );
    smooth(
      air.gain,
      aspiration
        ? (0.061 * aspiration) /
            Math.max(0.04, noiseResponse(formants, ctx.sampleRate))
        : 0,
    );
    bank.forEach(({ osc, level }, i) => {
      smooth(osc.frequency, f0 / 2);
      smooth(level.gain, model.weights[i]! * gain);
    });
    const tract = tractModel(formants);
    shelves.forEach((node, i) => smooth(node.gain, tract.gains[i]!));
    filters.forEach((f, i) => {
      smooth(f.frequency, tract.poles[i]!);
      smooth(f.Q, 20 * Math.log10(tract.poles[i]! / bandwidths[i]!));
    });
  }
  return {
    monitor,
    tune,
    start: (
      f0: number,
      f: Formants,
      controls = phonationPresets.modal.controls,
      natural = true,
    ) => {
      tune(f0, f, controls, natural, true);
      const now = ctx.currentTime;
      sources.forEach((s) => s.start(now));
      monitor.started = now;
      extend(now, true, natural);
    },
    stop: () => {
      const now = ctx.currentTime;
      if (stopped || now >= monitor.until) return;
      stopped = true;
      monitor.until = Math.min(monitor.until, now + 0.09);
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setTargetAtTime(0, now, 0.012);
      sources.forEach((s) => s.stop(monitor.until));
    },
  };
}

export function useVowelSynth(
  f0: number,
  formants: Formants,
  controls: PhonationControls,
  natural: boolean,
) {
  const ctx = useRef<AudioContext | null>(null);
  const voice = useRef<ReturnType<typeof makeVoice> | null>(null);
  const [monitor, setMonitor] = useState<VoiceMonitor>();
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const [rate, setRate] = useState(48000);
  useEffect(() => {
    voice.current?.tune(f0, formants, controls, natural);
  }, [f0, formants, controls, natural]);
  useEffect(
    () => () => {
      voice.current?.stop();
      voice.current = null;
      void ctx.current?.close();
      ctx.current = null;
    },
    [],
  );
  function stop() {
    voice.current?.stop();
    voice.current = null;
    setPlaying(false);
  }
  function play(f: Formants) {
    stop();
    focusMedia();
    setError('');
    try {
      const context = (ctx.current ??= new AudioContext());
      setRate(context.sampleRate);
      const live = makeVoice(context, () => {
        if (voice.current === live) {
          voice.current = null;
          setPlaying(false);
        }
      });
      voice.current = live;
      live.start(f0, f, controls, natural);
      setMonitor(live.monitor);
      setPlaying(true);
      void context.resume().catch(() => {
        if (voice.current === live) {
          stop();
          setError('音频未启动，请再次点击播放。');
        }
      });
    } catch {
      stop();
      setError('当前浏览器无法启动 Web Audio 合成。');
    }
  }
  return { play, stop, playing, error, rate, monitor };
}
