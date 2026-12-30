import type {
  Airstream,
  Place,
  Manner,
  VariantMark,
} from '../domain/phonetics';
import { pickText, type Locale } from '../i18n/locale';

export const placeLabels: Record<Place, string> = {
  bilabial: '双唇',
  labiodental: '唇齿',
  dental: '齿',
  alveolar: '齿龈',
  postalveolar: '齿龈后',
  'alveolo-palatal': '龈腭',
  retroflex: '卷舌',
  palatal: '硬腭',
  velar: '软腭',
  uvular: '小舌',
  pharyngeal: '咽',
  glottal: '声门',
};
export const placeEnglish: Record<Place, string> = {
  bilabial: 'Bilabial',
  labiodental: 'Labiodental',
  dental: 'Dental',
  alveolar: 'Alveolar',
  postalveolar: 'Postalveolar',
  'alveolo-palatal': 'Alveolo-palatal',
  retroflex: 'Retroflex',
  palatal: 'Palatal',
  velar: 'Velar',
  uvular: 'Uvular',
  pharyngeal: 'Pharyngeal',
  glottal: 'Glottal',
};
export const mannerLabels: Record<Manner, string> = {
  plosive: '塞音',
  nasal: '鼻音',
  trill: '颤音',
  tap: '闪音',
  fricative: '擦音',
  'lateral-fricative': '边擦音',
  approximant: '近音',
  'lateral-approximant': '边近音',
  affricate: '塞擦音',
};
export const mannerEnglish: Record<Manner, string> = {
  plosive: 'Plosive',
  nasal: 'Nasal',
  trill: 'Trill',
  tap: 'Tap / flap',
  fricative: 'Fricative',
  'lateral-fricative': 'Lateral fricative',
  approximant: 'Approximant',
  'lateral-approximant': 'Lateral approximant',
  affricate: 'Affricate',
};
export const airstreamEnglish: Record<Airstream, string> = {
  'pulmonic-egressive': 'Pulmonic egressive · Outward',
  ejective: 'Ejective · Glottalic egressive',
  implosive: 'Voiced implosive · Lowering larynx',
  click: 'Click · Velaric ingressive',
};
export const airstreamChinese: Record<Airstream, string> = {
  'pulmonic-egressive': '肺部呼气 · 向外',
  ejective: '喷音（挤喉音）· 声门外出',
  implosive: '浊内爆音 · 喉部下降',
  click: '嗒音（搭嘴音）· 口腔局部内入',
};

export function placeLabel(place: Place, locale: Locale): string {
  return pickText(locale, {
    zh: placeLabels[place],
    en: placeEnglish[place],
  });
}

export function mannerLabel(manner: Manner, locale: Locale): string {
  return pickText(locale, {
    zh: mannerLabels[manner],
    en: mannerEnglish[manner],
  });
}

export function airstreamLabel(airstream: Airstream, locale: Locale): string {
  if (locale === 'en') return airstreamEnglish[airstream];
  return airstreamChinese[airstream];
}

/**
 * Chinese prefixes for the secondary marks exposed by the construction lab.
 * Keeping these beside the place/manner labels lets a displayed title read as
 * one precise phonetic term, for example “清化浊齿龈鼻音” for [n̥].
 */
export const variantPrefixLabels: Partial<Record<VariantMark, string>> = {
  '̪': '齿化',
  '̺': '舌尖性',
  '̻': '舌叶性',
  '̼': '舌唇性',
  ʷ: '唇化',
  ʲ: '腭化',
  ˠ: '软腭化',
  ˤ: '咽化',
  ʰ: '送气',
  '̥': '清化',
  '̊': '清化',
  '̬': '浊化',
};

/**
 * English prefixes for the constructible secondary realizations. Voice
 * changes use a full phrase so the base category remains unambiguous, e.g.
 * “Voiceless realization of voiced alveolar nasal”.
 */
export const variantEnglishPrefixLabels: Partial<
  Record<VariantMark, string>
> = {
  '̪': 'Dentalized',
  '̺': 'Apical',
  '̻': 'Laminal',
  '̼': 'Linguolabial',
  ʷ: 'Labialized',
  ʲ: 'Palatalized',
  ˠ: 'Velarized',
  ˤ: 'Pharyngealized',
  ʰ: 'Aspirated',
  '̥': 'Voiceless realization of',
  '̊': 'Voiceless realization of',
  '̬': 'Voiced realization of',
};

export const phaseEnglish: Record<string, string> = {
  静息: 'Rest',
  接近目标: 'Approaching target',
  持续发音: 'Sustained articulation',
  恢复: 'Release to rest',
  形成闭塞: 'Forming closure',
  保持闭塞: 'Holding closure',
  压力积累: 'Pressure buildup',
  '释放 burst': 'Burst release',
  周期性接触: 'Periodic contact',
  快速接近: 'Rapid approach',
  单次接触: 'Single contact',
  离开: 'Moving away',
  接近: 'Approach',
  完全闭塞: 'Full closure',
  闭塞保持: 'Closure hold',
  摩擦释放: 'Fricative release',
  持续摩擦: 'Sustained frication',
  停顿: 'Pause',
  准备: 'Preparation',
  过渡元音: 'Transition vowel',
  持续发声: 'Sustained phonation',
  扩大封闭口腔: 'Expanding trapped oral cavity',
  '喉部上升 · 压缩空气': 'Larynx raises · compressing air',
  '喉部下降 · 扩大空间': 'Larynx lowers · expanding cavity',
  向外释放: 'Outward release',
  '前部释放 · 局部内入': 'Anterior release · local ingression',
  形成主要闭塞: 'Forming primary closure',
  '保持闭塞 · 准备除阻': 'Holding closure · preparing release',
  舌侧除阻: 'Lateral release',
  鼻腔除阻: 'Nasal release',
  口腔爆破: 'Oral burst',
  改变调音构形: 'Shaping articulation',
  保持目标构形: 'Holding target posture',
};

export function localizePhase(phase: string, locale: Locale): string {
  if (locale !== 'en') return phase;
  if (phaseEnglish[phase]) return phaseEnglish[phase]!;
  const match = phase.match(/^(\[[^\]]+\])(?:\s*·\s*|\s+)(.+)$/);
  if (match) {
    const [, prefix, rest] = match;
    const translated = phaseEnglish[rest!] ?? rest!;
    return `${prefix} · ${translated}`;
  }
  return phase;
}
