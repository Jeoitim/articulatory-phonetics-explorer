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
export function makeVoice(ctx: BaseAudioContext) {
  const source = ctx.createOscillator();
  source.type = 'sawtooth';
  const filters = bandwidths.map(() => ctx.createBiquadFilter());
  const envelope = ctx.createGain();
  envelope.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -20;
  limiter.knee.value = 8;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.12;
  source.connect(filters[0]!);
  filters[0]!.connect(filters[1]!);
  filters[1]!.connect(filters[2]!);
  filters[2]!.connect(envelope);
  envelope.connect(limiter);
  limiter.connect(ctx.destination);
  function tune(f0: number, formants: Formants, initial = false) {
    function smooth(p: AudioParam, value: number) {
      if (initial) p.setValueAtTime(value, ctx.currentTime);
      else p.setTargetAtTime(value, ctx.currentTime, 0.018);
    }
    smooth(source.frequency, f0);
    filters.forEach((f, i) => {
      smooth(f.frequency, formants[i]!);
      smooth(f.Q, 20 * Math.log10(formants[i]! / bandwidths[i]!));
    });
    // Compensate for the strongest harmonic when a resonance crosses it.
    let peak = 1;
    for (let k = 1; k * f0 <= 5000; k++)
      peak = Math.max(
        peak,
        10 ** (responseDb(k * f0, formants, ctx.sampleRate) / 20) / k,
      );
    envelope.gain.setTargetAtTime(
      Math.min(0.035, 0.1 / peak),
      ctx.currentTime,
      0.012,
    );
  }
  return {
    tune,
    start: (f0: number, f: Formants) => {
      tune(f0, f, true);
      source.start();
    },
    stop: () => {
      envelope.gain.cancelScheduledValues(ctx.currentTime);
      envelope.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
      source.stop(ctx.currentTime + 0.05);
    },
  };
}

export function useVowelSynth(f0: number, formants: Formants) {
  const ctx = useRef<AudioContext | null>(null);
  const voice = useRef<ReturnType<typeof makeVoice> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const [rate, setRate] = useState(48000);
  useEffect(() => {
    voice.current?.tune(f0, formants);
  }, [f0, formants]);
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
      const live = makeVoice(context);
      voice.current = live;
      live.start(f0, f);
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
  return { play, stop, playing, error, rate };
}
