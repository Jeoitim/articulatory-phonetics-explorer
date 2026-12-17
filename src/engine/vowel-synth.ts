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
export const bandwidths = [80, 100, 140];
// Independent teaching targets. Rows: close to open. Columns: front, central, back.
const spread: Formants[][] = [
  [
    [270, 2350, 3100],
    [290, 1700, 2660],
    [310, 1160, 2500],
  ],
  [
    [390, 2180, 2890],
    [430, 1560, 2570],
    [450, 1110, 2490],
  ],
  [
    [570, 1930, 2760],
    [590, 1490, 2520],
    [620, 1190, 2450],
  ],
  [
    [800, 1560, 2690],
    [770, 1320, 2550],
    [730, 1090, 2440],
  ],
];
const rounded: Formants[][] = [
  [
    [250, 1810, 2300],
    [270, 1300, 2230],
    [290, 760, 2200],
  ],
  [
    [360, 1660, 2270],
    [395, 1220, 2220],
    [420, 790, 2300],
  ],
  [
    [535, 1500, 2350],
    [550, 1190, 2300],
    [570, 870, 2370],
  ],
  [
    [740, 1340, 2390],
    [705, 1170, 2350],
    [675, 950, 2310],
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

// Magnitude response of the same three digital resonant low-pass biquads.
// Web Audio lowpass Q uses dB, while the bandwidth definition here is linear.
export function responseDb(hz: number, formants: Formants, rate = 48000) {
  const w = (2 * Math.PI * hz) / rate;
  return formants.reduce((sum, f, k) => {
    const w0 = (2 * Math.PI * f) / rate;
    const alpha = (Math.sin(w0) * bandwidths[k]!) / (2 * f);
    const num = ((1 - Math.cos(w0)) * (1 + Math.cos(w))) / 2;
    return (
      sum +
      20 *
        Math.log10(
          num / Math.hypot(Math.cos(w) - Math.cos(w0), alpha * Math.sin(w)),
        )
    );
  }, 0);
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
  for (let k = 1; k < pulses[0]!.real.length && (k * f0) / 2 <= 5000; k++) {
    const amp = partial(source, k);
    if (amp < 1e-6) continue;
    const hz = (k * f0) / 2;
    lines.push({ hz, db: 20 * Math.log10(amp) + responseDb(hz, f, rate) });
  }
  return lines;
}

// Estimate the RMS response to unit white noise after the aspiration
// high-pass (Butterworth) and the same three resonances as the voiced source.
function noiseResponse(f: Formants, rate: number) {
  let power = 0;
  for (let hz = 10; hz < 6000; hz += 20) {
    const ratio =
      Math.tan((Math.PI * 500) / rate) / Math.tan((Math.PI * hz) / rate);
    power += 10 ** (responseDb(hz, f, rate) / 10) / (1 + ratio ** 4);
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
  const air = ctx.createGain();
  const high = ctx.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 500;
  high.Q.value = 20 * Math.log10(Math.SQRT1_2);
  randomLoop(ctx.sampleRate).connect(high).connect(air).connect(filters[0]!);

  const jitter = ctx.createGain(),
    shimmer = ctx.createGain(),
    voiced = ctx.createGain();
  randomLoop(51).connect(jitter);
  randomLoop(38).connect(shimmer).connect(voiced.gain);
  voiced.connect(filters[0]!);
  const bank = pulses.map(({ real, imag }) => {
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(
      ctx.createPeriodicWave(real, imag, { disableNormalization: true }),
    );
    const level = ctx.createGain();
    osc.connect(level).connect(voiced);
    jitter.connect(osc.detune);
    sources.push(osc);
    return { osc, level };
  });
  filters[0]!.connect(filters[1]!);
  filters[1]!.connect(filters[2]!);
  filters[2]!.connect(envelope);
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
  function extend(now: number) {
    envelope.gain.cancelScheduledValues(now);
    envelope.gain.setTargetAtTime(1, now, 0.024);
    monitor.until = now + previewSeconds;
    envelope.gain.setTargetAtTime(0, monitor.until - 0.115, 0.019);
    sources.forEach((s) => s.stop(monitor.until));
  }

  function tune(
    f0: number,
    formants: Formants,
    controls = phonationPresets.modal.controls,
    initial = false,
  ) {
    const now = ctx.currentTime;
    if (stopped || (!initial && now >= monitor.until)) return;
    if (!initial) extend(now);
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
    smooth(jitter.gain, model.jitter);
    smooth(shimmer.gain, model.shimmer);
    smooth(
      air.gain,
      model.noise
        ? (0.061 * model.noise) /
            Math.max(0.04, noiseResponse(formants, ctx.sampleRate))
        : 0,
    );
    bank.forEach(({ osc, level }, i) => {
      smooth(osc.frequency, f0 / 2);
      smooth(level.gain, model.weights[i]! * gain);
    });
    filters.forEach((f, i) => {
      smooth(f.frequency, formants[i]!);
      smooth(f.Q, 20 * Math.log10(formants[i]! / bandwidths[i]!));
    });
  }
  return {
    monitor,
    tune,
    start: (
      f0: number,
      f: Formants,
      controls = phonationPresets.modal.controls,
    ) => {
      tune(f0, f, controls, true);
      const now = ctx.currentTime;
      sources.forEach((s) => s.start(now));
      monitor.started = now;
      extend(now);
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
) {
  const ctx = useRef<AudioContext | null>(null);
  const voice = useRef<ReturnType<typeof makeVoice> | null>(null);
  const [monitor, setMonitor] = useState<VoiceMonitor>();
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const [rate, setRate] = useState(48000);
  useEffect(() => {
    voice.current?.tune(f0, formants, controls);
  }, [f0, formants, controls]);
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
      live.start(f0, f, controls);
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
