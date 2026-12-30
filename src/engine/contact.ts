import type {
  Pose,
  Place,
  Manner,
  TongueKey,
  Consonant,
} from '../domain/phonetics';
import type { Locale } from '../i18n/locale';
import { zones, roofY } from './geometry';
export interface ArticulatoryContact {
  active: string;
  passive: string;
  passiveKey?: 'upper-lip';
  key: TongueKey | null;
  note?: string;
}
const namesZh: Record<TongueKey, string> = {
  tip: '舌尖前端',
  blade: '舌叶（舌尖后方）',
  front: '舌面前部',
  dorsum: '舌面后部',
  root: '舌根',
};
const namesEn: Record<TongueKey, string> = {
  tip: 'Tongue tip (apex)',
  blade: 'Tongue blade (lamina)',
  front: 'Tongue front',
  dorsum: 'Tongue dorsum (back)',
  root: 'Tongue root',
};
const passiveZh: Partial<Record<Place, string>> = {
  dental: '上齿',
  alveolar: '齿龈',
  postalveolar: '龈后',
  retroflex: '龈后／硬腭前缘',
  palatal: '硬腭',
  velar: '软腭',
  uvular: '小舌区',
  pharyngeal: '咽后壁',
};
const passiveEn: Partial<Record<Place, string>> = {
  dental: 'Upper teeth',
  alveolar: 'Alveolar ridge',
  postalveolar: 'Postalveolar region',
  retroflex: 'Postalveolar / front palate',
  palatal: 'Hard palate',
  velar: 'Velum (soft palate)',
  uvular: 'Uvular region',
  pharyngeal: 'Posterior pharyngeal wall',
};
/** Active and passive articulators are separate from the conventional IPA column. */
export function articulationContact(
  p: Pose,
  place: Place,
  manner?: Manner,
  sound?: Consonant,
  locale: Locale = 'en',
): ArticulatoryContact {
  const en = locale === 'en';
  const names = en ? namesEn : namesZh;
  const passive = en ? passiveEn : passiveZh;
  if (sound?.airstream === 'click') {
    const front = articulationContact(p, place, manner, undefined, locale);
    return {
      ...front,
      active: front.active + (en ? ' + tongue dorsum' : ' ＋ 舌面后部'),
      passive: front.passive + (en ? ' + velum' : ' ＋ 软腭'),
      note: en
        ? 'Two closures cooperate to drive the oral airstream; check the top view for lateral click release.'
        : '前后两处闭塞共同建立口腔气流机制；边搭嘴音的舌侧释放需结合俯视图。',
    };
  }
  if (
    sound?.variant === 'labial-velar' ||
    sound?.variant === 'labial-palatal'
  ) {
    const back = articulationContact(p, place, manner, undefined, locale);
    return {
      ...back,
      active: (en ? 'Lips + ' : '双唇 ＋ ') + back.active,
      passive: (en ? 'Between lips + ' : '唇间 ＋ ') + back.passive,
      note: en
        ? 'Both lips and tongue form simultaneous constrictions; it cannot be reduced to a single tongue place.'
        : '唇部与舌部同时形成狭窄，不能只标为单一舌部调音。',
    };
  }
  if (sound?.variant === 'dark-l') {
    const front = articulationContact(p, place, manner, undefined, locale);
    return {
      ...front,
      active: front.active + (en ? ' + tongue dorsum' : ' ＋ 舌面后部'),
      passive: front.passive + (en ? ' + velar region' : ' ＋ 软腭区'),
      note: en
        ? 'Maintains central alveolar contact and lateral channels while raising the tongue dorsum.'
        : '保留齿龈中央接触和舌侧通道，同时加入后舌抬高。',
    };
  }
  if (sound?.variant === 'sje')
    return {
      active: en ? 'Blade and dorsum (schematic)' : '舌叶与舌背（本示意）',
      passive: en ? 'Postalveolar & posterior region' : '龈后与后部狭窄区',
      key: 'blade',
      note: en
        ? 'Actual [ɧ] articulations vary widely; this diagram shows one approximation rather than a canonical template.'
        : '[ɧ] 的实际构形差异很大；此图只展示一种近似，不把它当作统一精确模板。',
    };
  const linguolabialKey: TongueKey | null =
    p.variantMark === '̼'
      ? 'tip'
      : p.tongue.tip.x <= 135 && p.tongue.tip.y >= 390 && p.tongue.tip.y <= 475
        ? 'tip'
        : p.tongue.blade.x <= 145
          ? 'blade'
          : null;
  if (linguolabialKey)
    return {
      active: names[linguolabialKey],
      passive: en ? 'Upper lip' : '上唇',
      passiveKey: 'upper-lip',
      key: linguolabialKey,
      note: en
        ? 'Tongue tip or blade contacts or approaches the upper lip; linguolabials use the diacritic [t̼ d̼].'
        : '舌尖或舌叶与上唇形成接触或狭窄；舌唇音用附加符号 [t̼ d̼] 标示。',
    };
  if (place === 'bilabial')
    return {
      active: en ? 'Lower lip' : '下唇',
      passive: en ? 'Upper lip' : '上唇',
      passiveKey: 'upper-lip',
      key: null,
    };
  if (place === 'labiodental')
    return {
      active: en ? 'Lower lip' : '下唇',
      passive: en ? 'Upper incisors' : '上门齿',
      key: null,
    };
  if (place === 'glottal')
    return {
      active: en ? 'Vocal folds' : '声带',
      passive: en ? 'Opposing fold / glottis' : '对侧声带／声门',
      key: null,
    };
  if (place === 'pharyngeal' && p.epiglottis > 0.5)
    return {
      active: en
        ? 'Aryepiglottic region (with root retraction)'
        : '杓会厌区（协同舌根后缩）',
      passive: en ? 'Laryngeal surface of epiglottis' : '会厌喉面',
      key: null,
      note: en
        ? 'The aryepiglottic folds narrow toward the epiglottis; the epiglottis shifts passively with nearby tissues rather than folding like a lid. Lateral anatomy is projected onto 2D.'
        : '杓会厌区向前上方收拢，接近会厌喉面；会厌随周围组织位移，不是吞咽式翻盖。侧向结构以二维投影示意。',
    };
  if (place === 'uvular' && manner === 'trill')
    return {
      active: en ? 'Uvula' : '小舌',
      passive: en ? 'Tongue dorsum' : '舌面后部',
      key: null,
    };
  if (place === 'alveolo-palatal')
    return {
      active: en
        ? 'Posterior blade and tongue front'
        : '舌叶后部与舌面前部',
      passive: en ? 'Postalveolar to front hard palate' : '龈后至硬腭前部',
      key: 'front',
      note: en
        ? 'Blade and tongue front rise together, forming an extended palatalized constriction rather than a single postalveolar point.'
        : '舌叶与舌面前部共同抬高，形成较长的腭化狭窄区；不能只凭一个龈后接近点判断。',
    };
  if (place === 'retroflex')
    return {
      active:
        p.retroflex > 0.85
          ? en
            ? 'Curled tip / underside of apex'
            : '反卷舌尖／舌尖下表面'
          : en
            ? 'Raised, retracted tongue tip'
            : '抬起并后撤的舌尖',
      passive: passive.retroflex!,
      key: 'tip',
      note: en
        ? 'Shows one retroflex realization; languages do not all require a strongly curled tongue tip.'
        : '这里展示一种卷舌构形；卷舌并不要求所有语言都采用强烈反卷。',
    };
  const z = zones.find((z) => z.place === place);
  let key: TongueKey = 'tip';
  if (z) {
    if (
      (place === 'alveolar' || place === 'postalveolar') &&
      z.keys.includes('blade') &&
      z.keys.includes('tip')
    ) {
      const bladeGap = p.tongue.blade.y - roofY(p.tongue.blade.x);
      const tipGap = p.tongue.tip.y - roofY(p.tongue.tip.x);
      if (bladeGap < tipGap - 8) {
        key = 'blade';
      } else if (tipGap < bladeGap - 8) {
        key = 'tip';
      } else {
        key = [...z.keys].sort(
          (a, b) =>
            Math.hypot(p.tongue[a].x - z.point.x, p.tongue[a].y - z.point.y) -
            Math.hypot(p.tongue[b].x - z.point.x, p.tongue[b].y - z.point.y),
        )[0]!;
      }
    } else {
      key = [...z.keys].sort(
        (a, b) =>
          Math.hypot(p.tongue[a].x - z.point.x, p.tongue[a].y - z.point.y) -
          Math.hypot(p.tongue[b].x - z.point.x, p.tongue[b].y - z.point.y),
      )[0]!;
    }
  }
  return {
    active: names[key],
    passive: passive[place] || place,
    key,
    ...(place === 'postalveolar' && key === 'tip'
      ? {
          note: en
            ? 'Can yield apical [ʃ̺]. This lab uses a laminal teaching preset; apical and laminal articulations are distinguished with IPA diacritics alongside tip orientation and overall tongue shape.'
            : '可形成舌尖型 [ʃ̺]。本项目采用舌叶型教学预设；舌尖性与舌叶性用 IPA 附加符号区分，还需结合舌尖朝向与整体形状区分卷舌音。',
        }
      : {}),
  };
}
