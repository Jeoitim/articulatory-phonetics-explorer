import { recordings, type Cue } from '../data/recording-cues';
import { consonants } from '../data/consonants';
import { vowels } from '../data/vowels';
import { interpolate, mixPose, preset, rest } from './geometry';
import { vowelPose } from './vowels';
import { sampleAnimation, ease } from './animation';
import { referenceFrame, referencePreview } from './reference-preview';
import { localizePhase } from '../data/labels';
import type { Locale } from '../i18n/locale';
import type { Place, Pose } from '../domain/phonetics';
import type { Phonation } from './phonation';

export function trackFor(path: string) {
  return recordings[path.split(/[?#]/)[0]!.split('/').pop()!];
}
const unit = (x: number) => Math.max(0, Math.min(1, x));
export type Gesture = {
  pose: Pose;
  place: Place;
  phase: string;
  flow: string;
  pressure: number;
  voiced: boolean;
  lateral: boolean;
  phonation?: Phonation;
  token: string;
};
const quiet: Gesture = {
  pose: rest,
  place: 'alveolar',
  phase: '停顿',
  flow: 'off',
  pressure: 0,
  voiced: false,
  lateral: false,
  token: '',
};

// Marked variants can require multiple geometry searches. Keep templates
// per cue and clone before applying a time-dependent gesture.
const templates = new WeakMap<Cue, ReturnType<typeof referencePreview>>();
function sample(cue: Cue, ms: number): Gesture {
  const [start, end, token, release] = cue;
  const local = unit((ms - start) / (end - start));
  const key =
    token === 'V' ? 'a' : token === 'ɚ' ? 'ə˞' : token.replace('͜', '͡');
  const base = key.normalize('NFD')[0]!;
  const vowel = vowels.find((v) => v.symbol === base);
  if (!templates.has(cue)) templates.set(cue, referencePreview(key));
  const model = structuredClone(templates.get(cue));
  if (vowel) {
    const pose = model?.to ?? vowelPose(vowel);
    if (key.includes('˞')) {
      const r = preset(consonants.find((s) => s.symbol === 'ɹ')!);
      pose.tongue = interpolate(pose, r, 0.52).tongue;
    }
    if (key.includes('̘') || key.includes('̙'))
      pose.tongue.root.x += key.includes('̘') ? -12 : 12;
    const phase = token === 'V' ? '过渡元音' : '[' + token + '] · 持续发声';
    return {
      ...quiet,
      pose,
      place: vowel.backness < 0.5 ? 'palatal' : 'velar',
      phase,
      token,
      phonation: model?.phonation,
      voiced: true,
      flow: pose.velum > 0.5 ? 'nasal' : 'smooth',
    };
  }
  const sound =
    consonants.find((s) => s.symbol === key) ??
    consonants.find((s) => s.symbol === base);
  if (!sound) return quiet;
  const common = {
    token,
    place: model?.place ?? sound.place,
    voiced: model?.sound?.voiced ?? sound.voiced,
    lateral: model?.lateral ?? sound.airflow === 'lateral',
    phonation: model?.phonation,
  };
  const name = '[' + token + '] ';
  if (key.endsWith('̚'))
    return {
      ...quiet,
      ...common,
      pose: preset(sound),
      phase: name + '保持闭塞',
    };
  // Warp individual gesture landmarks onto acoustic events, never onto the whole file.
  const pivot = model?.release
    ? 0.54
    : sound.airstream !== 'pulmonic-egressive'
      ? 0.585
      : sound.manner === 'affricate'
        ? 0.53
        : 0.66;
  const r = release ?? start + (end - start) * 0.65;
  const stop =
    sound.manner === 'plosive' ||
    sound.manner === 'affricate' ||
    release !== undefined;
  const t = stop
    ? ms < r
      ? 0.32 + (pivot - 0.32) * unit((ms - start) / (r - start))
      : pivot + (0.81 - pivot) * unit((ms - r) / Math.max(58, end - r))
    : sound.manner === 'tap'
      ? 0.44 + 0.14 * local
      : 0.21 + 0.58 * local;
  let state =
    model && (model.release || model.sound)
      ? referenceFrame(model, t)
      : sampleAnimation(sound, t);
  if (model && !model.release && !model.sound) {
    if (!stop)
      state = { ...state, pose: model.to, flow: model.flow ?? state.flow };
    else
      state = {
        ...state,
        pose: mixPose(model.to, state.pose, ease((ms - r) / 38)),
      };
  }
  if (key === 'k͡p') state.pose.lowerLip = 1 - 0.55 * ease((ms - r) / 38);
  if (key.includes('ʰ') && ms >= r)
    state.pose.glottis += (1 - state.pose.glottis) * ease((ms - r) / 26);
  const sustaining =
    !stop &&
    [
      'fricative',
      'lateral-fricative',
      'nasal',
      'approximant',
      'lateral-approximant',
    ].includes(sound.manner);
  return {
    ...state,
    ...common,
    phase:
      name +
      (sustaining
        ? state.flow === 'turbulent'
          ? '持续摩擦'
          : '持续发音'
        : state.phase),
  };
}

// A small gap keeps the articulators near the two sounds. Only a long
// silence gives them enough time to return to the neutral posture.
function transition(a: Cue, b: Cue, ms: number) {
  const gap = b[0] - a[1];
  const before = Math.min(
    68,
    (a[1] - a[0]) * 0.43,
    a[3] === undefined ? Infinity : Math.max(0, a[1] - a[3]),
  );
  const after = Math.min(
    72,
    (b[1] - b[0]) * 0.43,
    b[3] === undefined ? Infinity : Math.max(0, b[3] - b[0]),
  );
  const from = a[1] - before,
    to = b[0] + after;
  if (ms < from || ms > to || to <= from) return;
  const left = sample(a, Math.min(a[1], ms)).pose;
  const right = sample(b, Math.max(b[0], ms)).pose;
  if (gap <= 95) return mixPose(left, right, ease((ms - from) / (to - from)));
  const travel = Math.min(165, (to - from) / 2);
  const depth = ease((gap - 95) / 175);
  const middle = mixPose(
    mixPose(sample(a, a[1]).pose, sample(b, b[0]).pose, 0.5),
    rest,
    depth,
  );
  return ms < (from + to) / 2
    ? mixPose(left, middle, ease((ms - from) / travel))
    : mixPose(middle, right, ease((ms - to + travel) / travel));
}

export function gestureAt(
  track: [number, Cue[]],
  fraction: number,
  locale: Locale = 'en',
): Gesture {
  const [length, cues] = track;
  const ms = unit(fraction) * length;
  const idx = cues.findIndex((c) => c[1] > ms);
  const last = cues.at(-1);
  if (!last) return { ...quiet, phase: localizePhase(quiet.phase, locale) };
  if (idx < 0)
    return {
      ...quiet,
      phase: localizePhase(quiet.phase, locale),
      pose: sample(last, last[1]).pose,
    };
  const cue = cues[idx]!;
  const prev = cues[idx - 1],
    next = cues[idx + 1];
  const preparing = ms < cue[0];
  const current = sample(cue, Math.max(ms, cue[0]));
  const incoming = prev && transition(prev, cue, ms);
  const outgoing = next && transition(cue, next, ms);
  const pose = incoming ?? outgoing ?? current.pose;
  if (preparing)
    return {
      ...quiet,
      pose,
      place: current.place,
      phase: localizePhase(cue[0] - ms < 75 ? '准备' : '停顿', locale),
    };
  return { ...current, pose, phase: localizePhase(current.phase, locale) };
}
