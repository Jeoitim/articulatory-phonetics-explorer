import type { Consonant, Pose, VariantMark } from '../domain/phonetics';
import type { Locale } from '../i18n/locale';
import { consonants } from '../data/consonants';
import { constrain, preset, isPlausible, pharyngealize } from './geometry';
export interface ArticulatoryVariant {
  label: string;
  /** IPA secondary articulation mark for the displayed realization. */
  mark?: VariantMark;
  pose: Pose;
}
const variantLabelsZh: Record<string, string> = {
  laminal: '舌叶型',
  apical: '舌尖型',
  weakerRetroflex: '较弱反卷',
  dental: '齿化',
  linguolabial: '舌唇',
  labialized: '唇化',
  palatalized: '腭化',
  velarized: '软腭化',
  pharyngealized: '咽化',
  devoiced: '清化',
  voiced: '浊化',
  aspirated: '送气',
};
const variantLabelsEn: Record<string, string> = {
  laminal: 'Laminal',
  apical: 'Apical',
  weakerRetroflex: 'Weaker retroflex',
  dental: 'Dentalized',
  linguolabial: 'Linguolabial',
  labialized: 'Labialized',
  palatalized: 'Palatalized',
  velarized: 'Velarized',
  pharyngealized: 'Pharyngealized',
  devoiced: 'Devoiced',
  voiced: 'Voiced',
  aspirated: 'Aspirated',
};
export function articulatoryVariants(
  sound: Consonant,
  locale: Locale = 'en',
): ArticulatoryVariant[] {
  const labels = locale === 'en' ? variantLabelsEn : variantLabelsZh;
  if (sound.airstream !== 'pulmonic-egressive' || sound.variant === 'sje')
    return [];
  const base = preset(sound);
  const gap =
    sound.manner === 'fricative' ? 13 : sound.manner === 'approximant' ? 42 : 0;
  const variants: ArticulatoryVariant[] = [];
  const pushVariant = (key: string, pose: Pose, mark?: VariantMark) => {
    pose.variantOf = sound.symbol;
    if (mark) pose.variantMark = mark;
    variants.push({ label: labels[key] ?? key, mark, pose });
  };
  if (
    sound.place === 'alveolar' &&
    !['trill', 'tap', 'approximant'].includes(sound.manner)
  ) {
    const laminal = structuredClone(base);
    laminal.tongue.tip = { x: 175, y: 435 };
    laminal.tongue.blade = { x: 220, y: 385 + gap };
    laminal.tongue.front = { x: 335, y: 455 };
    if (isPlausible(laminal)) pushVariant('laminal', laminal, '̻');
    const apical = structuredClone(base);
    apical.tongue.tip = { x: 230, y: 385 + gap };
    apical.tongue.blade = { x: 260, y: 425 + gap };
    if (isPlausible(apical)) pushVariant('apical', apical, '̺');
  } else if (
    sound.place === 'postalveolar' &&
    ['fricative', 'affricate'].includes(sound.manner)
  ) {
    const apical = structuredClone(base);
    apical.tongue.tip = { x: 270, y: 347 + gap };
    apical.tongue.blade = { x: 306, y: 395 + gap };
    apical.tongue.front = { x: 385, y: 425 };
    if (isPlausible(apical)) pushVariant('apical', apical, '̺');
  } else if (sound.place === 'retroflex') {
    const weakerRetroflex = structuredClone(base);
    weakerRetroflex.tongue.tip = { x: 270, y: 342 + gap };
    weakerRetroflex.retroflex = 0.7;
    if (isPlausible(weakerRetroflex))
      pushVariant('weakerRetroflex', weakerRetroflex);
  }

  const hasDedicatedDentalCounterpart = consonants.some(
    (candidate) =>
      candidate.place === 'dental' &&
      candidate.airstream === sound.airstream &&
      candidate.manner === sound.manner &&
      candidate.voiced === sound.voiced &&
      candidate.velum === sound.velum &&
      candidate.airflow === sound.airflow,
  );
  if (
    sound.place === 'alveolar' &&
    !sound.variant &&
    !hasDedicatedDentalCounterpart
  ) {
    const dental = structuredClone(base);
    dental.tongue.tip = { x: 164, y: 418 + gap };
    if (isPlausible(dental)) pushVariant('dental', dental, '̪');
  }
  if (sound.place === 'alveolar' && !sound.variant) {
    const linguolabial = structuredClone(base);
    linguolabial.tongue.tip = { x: 118, y: 422 + gap };
    if (isPlausible(linguolabial))
      pushVariant('linguolabial', linguolabial, '̼');
  }

  const preservePrimary = (pose: Pose) => {
    if (
      ['dental', 'alveolar', 'postalveolar', 'retroflex'].includes(sound.place)
    ) {
      pose.tongue.tip = { ...base.tongue.tip };
      pose.tongue.blade = { ...base.tongue.blade };
    }
    return pose;
  };
  const addSecondary = (
    key: string,
    mark: VariantMark,
    transform: (pose: Pose) => Pose,
  ) => {
    const pose = preservePrimary(transform(structuredClone(base)));
    if (isPlausible(pose)) pushVariant(key, pose, mark);
  };
  if (!sound.variant && !['bilabial', 'labiodental'].includes(sound.place))
    addSecondary('labialized', 'ʷ', (pose) => {
      pose.rounding = 0.8;
      return pose;
    });
  if (
    !sound.variant &&
    !['palatal', 'alveolo-palatal', 'glottal'].includes(sound.place)
  )
    addSecondary('palatalized', 'ʲ', (pose) => {
      const moved = constrain(
        pose,
        'front',
        { x: pose.tongue.front.x - 4, y: pose.tongue.front.y - 78 },
        false,
      );
      return moved;
    });
  if (
    !sound.variant &&
    !['velar', 'uvular', 'pharyngeal', 'glottal'].includes(sound.place)
  )
    addSecondary('velarized', 'ˠ', (pose) =>
      constrain(pose, 'dorsum', { x: 530, y: 405 }, false),
    );
  if (
    !sound.variant &&
    !['uvular', 'pharyngeal', 'glottal'].includes(sound.place)
  )
    addSecondary('pharyngealized', 'ˤ', pharyngealize);
  if (!sound.variant) {
    const phonation = structuredClone(base);
    if (sound.voiced) {
      phonation.glottis = 1;
      if (isPlausible(phonation)) pushVariant('devoiced', phonation, '̥');
    } else {
      phonation.glottis = 0.16;
      if (isPlausible(phonation)) pushVariant('voiced', phonation, '̬');
    }
  }
  if (
    !sound.variant &&
    ['plosive', 'affricate'].includes(sound.manner) &&
    sound.place !== 'glottal'
  )
    addSecondary('aspirated', 'ʰ', (pose) => {
      pose.aspiration = 1;
      pose.glottis = 1;
      return pose;
    });
  return variants;
}
