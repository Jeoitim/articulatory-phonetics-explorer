import { recordings, type Cue } from '../data/recording-cues';
import { consonants } from '../data/consonants';
import { vowels } from '../data/vowels';
import { interpolate, preset, rest } from './geometry';
import { vowelPose } from './vowels';
import { sampleAnimation } from './animation';
import { referenceFrame, referencePreview } from './reference-preview';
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

function sample([start, end, token, release]: Cue, ms: number): Gesture {
  const local = unit((ms - start) / (end - start));
  const key =
    token === 'V' ? 'a' : token === 'ɚ' ? 'ə˞' : token.replace('͜', '͡');
  const base = key.normalize('NFD')[0]!;
  const vowel = vowels.find((v) => v.symbol === base);
  const model = referencePreview(key);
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
      : pivot + (0.81 - pivot) * unit((ms - r) / (end - r))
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
    else if (ms < r) state = { ...state, pose: model.to };
  }
  if (key === 'k͡p') state.pose.lowerLip = ms < r ? 1 : 0.45;
  if (key.includes('ʰ') && ms >= r) state.pose.glottis = 1;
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

export function gestureAt(track: [number, Cue[]], fraction: number): Gesture {
  const [length, cues] = track;
  const ms = unit(fraction) * length;
  const idx = cues.findIndex((c) => c[1] > ms);
  if (idx < 0) return quiet;
  const cue = cues[idx]!;
  const prev = cues[idx - 1],
    next = cues[idx + 1];
  if (ms < cue[0]) {
    const lead = Math.min(70, (cue[0] - (prev?.[1] ?? 0)) / 2);
    if (ms < cue[0] - lead) return quiet;
    const target = sample(cue, cue[0]);
    return {
      ...quiet,
      place: target.place,
      phase: '准备',
      pose: interpolate(rest, target.pose, 1 - (cue[0] - ms) / lead),
    };
  }
  const current = sample(cue, ms);
  const edge = Math.min(60, (cue[1] - cue[0]) * 0.38);
  if (prev?.[1] === cue[0] && ms - cue[0] < edge) {
    const last = sample(prev, prev[1]);
    current.pose = interpolate(
      last.pose,
      current.pose,
      unit((ms - cue[0]) / edge),
    );
  } else if (next?.[0] !== cue[1] && cue[1] - ms < edge) {
    current.pose = interpolate(current.pose, rest, 1 - (cue[1] - ms) / edge);
  } else if (!prev && cue[0] === 0 && ms < edge && !cue[3]) {
    current.pose = interpolate(rest, current.pose, ms / edge);
  }
  return current;
}
