import type { Consonant, Place, Manner } from '../domain/phonetics';
import { placeLabels, mannerLabels } from './labels';
import {
  additionalExamplesEn,
  extendedArticulationEn,
} from './consonants-en';
type Spec = [string, Place, Manner, boolean, string, string];
const specs: Spec[] = [
  [
    'ʈ',
    'retroflex',
    'plosive',
    false,
    'Voiceless retroflex plosive',
    '印地语 ट；卷舌实现因语言而异，不要求每次都极度卷曲。',
  ],
  [
    'ɖ',
    'retroflex',
    'plosive',
    true,
    'Voiced retroflex plosive',
    '印地语 ड；与齿音 द 的部位相区别。',
  ],
  [
    'c',
    'palatal',
    'plosive',
    false,
    'Voiceless palatal plosive',
    '匈牙利语 ty 常分析为硬腭塞音，实际释放可带摩擦。',
  ],
  [
    'ɟ',
    'palatal',
    'plosive',
    true,
    'Voiced palatal plosive',
    '匈牙利语 gy；不要把它等同于英语字母 j。',
  ],
  [
    'q',
    'uvular',
    'plosive',
    false,
    'Voiceless uvular plosive',
    '标准阿拉伯语 ق；不同方言可能采用其他实现。',
  ],
  [
    'ɢ',
    'uvular',
    'plosive',
    true,
    'Voiced uvular plosive',
    '暂无核验的词例。请结合示例录音，与软腭塞音 [ɡ] 对比。',
  ],
  [
    'ʔ',
    'glottal',
    'plosive',
    false,
    'Glottal stop',
    '阿拉伯语 hamza；部分德语元音起始处的喉塞。',
  ],
  [
    'ɱ',
    'labiodental',
    'nasal',
    true,
    'Labiodental nasal',
    '英语 emphasis 中鼻音可受后续 [f] 同化为唇齿部位。',
  ],
  [
    'ɳ',
    'retroflex',
    'nasal',
    true,
    'Retroflex nasal',
    '印地语 ण；与齿龈或齿鼻音不同。',
  ],
  [
    'ɲ',
    'palatal',
    'nasal',
    true,
    'Palatal nasal',
    '西班牙语 año 的 ñ；法语 agneau 中的 gn。',
  ],
  [
    'ɴ',
    'uvular',
    'nasal',
    true,
    'Uvular nasal',
    '日语韵尾鼻音的部分实现可偏小舌；不是所有 ん 的固定发音。',
  ],
  [
    'ʙ',
    'bilabial',
    'trill',
    true,
    'Bilabial trill',
    '少数语言使用双唇颤音；暂无核验的词例。',
  ],
  [
    'ʀ',
    'uvular',
    'trill',
    true,
    'Uvular trill',
    '部分德语、法语说话人的 r 可采用小舌颤音。',
  ],
  [
    'ⱱ',
    'labiodental',
    'tap',
    true,
    'Labiodental flap',
    '部分中非语言具有唇齿闪音；这里展示下唇的一次短暂接触。',
  ],
  [
    'ɽ',
    'retroflex',
    'tap',
    true,
    'Retroflex flap',
    '印地语 ड़；不能只根据静态卷舌姿态与塞音区分。',
  ],
  [
    'ɸ',
    'bilabial',
    'fricative',
    false,
    'Voiceless bilabial fricative',
    '日语 ふ 的首辅音常为双唇擦音，后接元音会影响唇形。',
  ],
  [
    'β',
    'bilabial',
    'fricative',
    true,
    'Voiced bilabial fricative',
    '西班牙语元音间 b 常更开放，为 [β̞]，并非总是此处的擦音。',
  ],
  [
    'ʂ',
    'retroflex',
    'fricative',
    false,
    'Voiceless retroflex sibilant',
    '普通话 sh 常以 [ʂ] 表示；舌尖型实现不一定有强烈反卷。',
  ],
  [
    'ʐ',
    'retroflex',
    'fricative',
    true,
    'Voiced retroflex sibilant',
    '普通话 r 的一些实现接近此类，也可更像近音。',
  ],
  [
    'ç',
    'palatal',
    'fricative',
    false,
    'Voiceless palatal fricative',
    '德语 ich；区别于 Bach 中的后部擦音。',
  ],
  [
    'ʝ',
    'palatal',
    'fricative',
    true,
    'Voiced palatal fricative',
    '部分西班牙语 y 的实现；不少语境中更开放。',
  ],
  [
    'ɣ',
    'velar',
    'fricative',
    true,
    'Voiced velar fricative',
    '西班牙语元音间 g 常为更开放的 [ɣ̞]；不要与此处的擦音直接等同。',
  ],
  [
    'χ',
    'uvular',
    'fricative',
    false,
    'Voiceless uvular fricative',
    '部分德语 ach、部分荷兰语 g 的实现可偏小舌。',
  ],
  [
    'ʁ',
    'uvular',
    'fricative',
    true,
    'Voiced uvular fricative',
    '法语 r 的常见类型，清浊及狭窄程度受语境影响。',
  ],
  [
    'ħ',
    'pharyngeal',
    'fricative',
    false,
    'Voiceless pharyngeal fricative',
    '阿拉伯语 ح；实际构形常涉及下咽与会厌附近。',
  ],
  [
    'ʕ',
    'pharyngeal',
    'fricative',
    true,
    'Voiced pharyngeal fricative',
    '阿拉伯语 ع；实际可呈近音或更复杂的喉部实现。',
  ],
  [
    'ɦ',
    'glottal',
    'fricative',
    true,
    'Voiced glottal fricative',
    '捷克语 h；常涉及气声，不能仅看成持续振动的 [h]。',
  ],
  [
    'ɬ',
    'alveolar',
    'lateral-fricative',
    false,
    'Voiceless alveolar lateral fricative',
    '威尔士语 ll；气流从舌侧狭窄通道通过。',
  ],
  [
    'ɮ',
    'alveolar',
    'lateral-fricative',
    true,
    'Voiced alveolar lateral fricative',
    '蒙古语 л 的部分实现为浊边擦音。',
  ],
  [
    'ʋ',
    'labiodental',
    'approximant',
    true,
    'Labiodental approximant',
    '芬兰语 v 常接近唇齿近音。',
  ],
  [
    'ɻ',
    'retroflex',
    'approximant',
    true,
    'Retroflex approximant',
    '部分英语 r 可采用此类构形；另有舌体隆起型。',
  ],
  [
    'ɰ',
    'velar',
    'approximant',
    true,
    'Velar approximant',
    '暂无核验的词例。与圆唇的 [w] 区别在唇部调音。',
  ],
  [
    'ɭ',
    'retroflex',
    'lateral-approximant',
    true,
    'Retroflex lateral approximant',
    '泰米尔语 ள；与齿龈边近音不同。',
  ],
  [
    'ʎ',
    'palatal',
    'lateral-approximant',
    true,
    'Palatal lateral approximant',
    '意大利语 figlio 的 gli；部分西班牙语方言的 ll。',
  ],
  [
    'ʟ',
    'velar',
    'lateral-approximant',
    true,
    'Velar lateral approximant',
    '暂无核验的词例。注意与带软腭化的齿龈 [ɫ] 区别。',
  ],
];
const process: Record<Manner, string> = {
  plosive: '完全闭塞，阻断出口气流，再解除接触形成释放。',
  nasal: '保持口腔闭塞，同时降低软腭，让气流经鼻腔通过。',
  trill: '由气流驱动相应器官周期性接触与分离，图中为减速机制示意。',
  tap: '相应器官快速接触目标一次后离开；不能用持续闭塞代替。',
  fricative: '保持狭窄通道，气流产生持续摩擦。实际噪声依三维狭窄形状而变。',
  'lateral-fricative':
    '中央接触，舌侧保留狭窄通道并产生摩擦；请同时查看俯视图。',
  approximant: '接近目标部位但保留较宽通道，不产生典型持续摩擦。',
  'lateral-approximant':
    '中央接触，舌侧保留开放通道；矢状面无法独自显示这种差异。',
  affricate: '先形成闭塞，接着释放为同一部位附近的持续摩擦。',
};
function make([
  symbol,
  place,
  manner,
  voiced,
  audio,
  example,
]: Spec): Consonant {
  return {
    symbol,
    place,
    manner,
    voiced,
    unicode: Array.from(symbol).map(
      (c) => 'U+' + c.codePointAt(0)!.toString(16).toUpperCase(),
    ),
    name: audio,
    zh: `${voiced ? '浊' : '清'}${placeLabels[place]}${mannerLabels[manner]}`,
    velum: manner === 'nasal' ? 'lowered' : 'raised',
    airflow: manner.startsWith('lateral') ? 'lateral' : 'central',
    airstream: 'pulmonic-egressive',
    articulation: process[manner],
    articulationEn: extendedArticulationEn[manner],
    acoustics:
      manner === 'nasal'
        ? '鼻腔共鸣和反共振是重要声学线索。'
        : manner.includes('fricative')
          ? '摩擦噪声的频谱依通道形状与共鸣腔而变。'
          : '注意接触时序、共振和相邻音过渡；图示不计算真实声学频谱。',
    acousticsEn:
      manner === 'nasal'
        ? 'Nasal resonance and anti-formants are key acoustic cues.'
        : manner.includes('fricative')
          ? 'Frication noise spectrum varies with channel shape and resonating cavities.'
          : 'Observe contact timing, resonance, and transitions into adjacent sounds; no real spectrum is computed here.',
    examples: [example],
    examplesEn: [additionalExamplesEn[symbol] ?? example],
    audioFile: audio + '.ogg',
    preset: place,
    animationPreset: manner,
  };
}
export const additionalConsonants = specs.map(make);
export const extendedConsonants: Consonant[] = [
  {
    ...make([
      'ɧ',
      'postalveolar',
      'fricative',
      false,
      'Voiceless dorso-palatal velar fricative',
      '瑞典语 sj 音具有显著地域和个体差异。此处只示意一种后部调音，不能当作唯一固定的双重构形。',
    ]),
    secondaryPlace: 'velar',
    variant: 'sje',
    zh: '同时发 ʃ 和 x（实际构形可变）',
  },
  {
    ...make([
      'w',
      'velar',
      'approximant',
      true,
      'Voiced labial-velar approximant',
      '英语 we；唇部圆拢与舌背接近软腭共同参与。',
    ]),
    secondaryPlace: 'bilabial',
    variant: 'labial-velar',
    zh: '浊唇软腭近音',
  },
  {
    ...make([
      'ʍ',
      'velar',
      'fricative',
      false,
      'Voiceless labial-velar fricative',
      '部分英语口音区分 which 与 witch；具体方法的分析存在变化。',
    ]),
    secondaryPlace: 'bilabial',
    variant: 'labial-velar',
    zh: '清唇软腭擦音',
  },
  {
    ...make([
      'ɥ',
      'palatal',
      'approximant',
      true,
      'Voiced labial-palatal approximant',
      '法语 huit；同时具有圆唇和硬腭接近。',
    ]),
    secondaryPlace: 'bilabial',
    variant: 'labial-palatal',
    zh: '浊唇硬腭近音',
  },
  {
    ...make([
      'ɕ',
      'alveolo-palatal',
      'fricative',
      false,
      'Voiceless alveolo-palatal sibilant',
      '普通话 x；与 [ʃ] 的舌面形状及抬高程度不同。',
    ]),
    variant: 'alveolo-palatal',
    zh: '清龈腭擦音',
  },
  {
    ...make([
      'ʑ',
      'alveolo-palatal',
      'fricative',
      true,
      'Voiced alveolo-palatal sibilant',
      '波兰语 ź；不是把普通话 x 简单浊化的语言实例。',
    ]),
    variant: 'alveolo-palatal',
    zh: '浊龈腭擦音',
  },
  {
    ...make([
      'ɫ',
      'alveolar',
      'lateral-approximant',
      true,
      'Velarized alveolar lateral approximant',
      '英语 feel 常出现暗 l；保留齿龈接触并附加后部调音。',
    ]),
    secondaryPlace: 'velar',
    variant: 'dark-l',
    zh: '软腭化齿龈边近音',
  },
  {
    ...make([
      'ɺ',
      'alveolar',
      'tap',
      true,
      'Alveolar lateral flap',
      '日语 r 的部分实现带边侧性质；不是所有语境的固定实现。',
    ]),
    airflow: 'lateral',
    variant: 'lateral-tap',
    zh: '浊齿龈边闪音',
  },
  {
    ...make([
      'ʜ',
      'pharyngeal',
      'fricative',
      false,
      'Voiceless epiglottal fricative',
      '暂无核验的词例；下咽及会厌附近结构参与狭窄。',
    ]),
    variant: 'epiglottal',
    zh: '清会厌擦音',
  },
  {
    ...make([
      'ʢ',
      'pharyngeal',
      'fricative',
      true,
      'Voiced epiglottal fricative',
      '某些实现可带颤动；这里使用 IPA 的类别名称，机制仍有个体差异。',
    ]),
    variant: 'epiglottal',
    zh: '浊会厌擦音',
  },
  {
    ...make([
      'ʡ',
      'pharyngeal',
      'plosive',
      false,
      'Epiglottal plosive',
      '暂无核验的词例。会厌区闭塞不能简化为舌尖接触。',
    ]),
    variant: 'epiglottal',
    zh: '会厌塞音',
  },
  ...(['t͡s', 'd͡z', 't͡ʃ', 'd͡ʒ', 't͡ɕ', 'd͡ʑ', 'ʈ͡ʂ', 'ɖ͡ʐ'] as const).map(
    (symbol, i) => ({
      ...make([
        symbol,
        i < 2
          ? 'alveolar'
          : i < 4
            ? 'postalveolar'
            : i < 6
              ? 'alveolo-palatal'
              : 'retroflex',
        'affricate',
        i % 2 === 1,
        [
          'Voiceless alveolar sibilant affricate',
          'Voiced alveolar sibilant affricate',
          'Voiceless palato-alveolar affricate',
          'Voiced palato-alveolar affricate',
          'Voiceless alveolo-palatal affricate',
          'Voiced alveolo-palatal affricate',
          'Voiceless retroflex affricate',
          'Voiced retroflex affricate',
        ][i]!,
        i === 0
          ? '普通话 z 为清不送气齿龈塞擦音。'
          : i === 2
            ? '英语 church；存在送气及语境差异。'
            : i === 3
              ? '英语 judge。'
              : i === 4
                ? '普通话 j；送气对立通常用附加符号表示。'
                : i === 6
                  ? '普通话 zh；与 [t͡ʃ] 不应简单等同。'
                  : '暂无核验的词例，请结合示例录音。',
      ]),
      ...(i === 4 || i === 5 ? { variant: 'alveolo-palatal' as const } : {}),
    }),
  ),
];
