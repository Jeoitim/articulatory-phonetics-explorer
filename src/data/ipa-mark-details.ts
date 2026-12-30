import { ipaReferenceAudio } from './ipa-reference-audio';
import { termParts, type Locale } from '../i18n/locale';
export const markEnglish: Record<string, string> = {
  清化: 'Voiceless',
  浊化: 'Voiced',
  送气: 'Aspirated',
  气声性: 'Breathy voiced',
  嘎裂声性: 'Creaky voiced',
  鼻化: 'Nasalized',
  更圆: 'More rounded',
  略展: 'Less rounded',
  偏前: 'Advanced',
  偏后: 'Retracted',
  央化: 'Centralized',
  中央化: 'Mid-centralized',
  偏高: 'Raised',
  偏低: 'Lowered',
  舌根偏前: 'Advanced tongue root',
  舌根偏后: 'Retracted tongue root',
  齿化: 'Dental',
  舌尖性: 'Apical',
  舌叶性: 'Laminal',
  舌唇: 'Linguolabial',
  唇化: 'Labialized',
  腭化: 'Palatalized',
  软腭化: 'Velarized',
  咽化: 'Pharyngealized',
  软腭化或咽化: 'Velarized or pharyngealized',
  成音节: 'Syllabic',
  不成音节: 'Non-syllabic',
  'r 音色': 'Rhoticity',
  鼻除阻: 'Nasal release',
  边除阻: 'Lateral release',
  无可听见除阻: 'No audible release',
  主重音: 'Primary stress',
  次重音: 'Secondary stress',
  长: 'Long',
  半长: 'Half-long',
  超短: 'Extra-short',
  '小（音步）组块': 'Minor (foot) group',
  '大（语调）组块': 'Major (intonation) group',
  音节间隔: 'Syllable break',
  '连接（间隔不出现）': 'Linking (absence of a break)',
  '连音符 · 塞擦音或双重调音': 'Tie bar · Affricates and double articulations',
  超高: 'Extra high',
  高: 'High',
  中: 'Mid',
  低: 'Low',
  超低: 'Extra low',
  升: 'Rising',
  降: 'Falling',
  高升: 'High rising',
  低升: 'Low rising',
  升降: 'Rising-falling',
  降阶: 'Downstep',
  升阶: 'Upstep',
  整体上升: 'Global rise',
  整体下降: 'Global fall',
};
export const markGroupEnglish: Record<string, string> = {
  '附加符号 · 发声与气流': 'Diacritics · Phonation & airflow',
  '附加符号 · 舌位与唇形': 'Diacritics · Tongue position & rounding',
  '附加符号 · 接触部位与次要调音':
    'Diacritics · Place & secondary articulation',
  '附加符号 · 成音节与除阻': 'Diacritics · Syllabicity & release',
  '超音段 · 重音与时长': 'Suprasegmentals · Stress & length',
  '超音段 · 边界与连接': 'Suprasegmentals · Boundaries & linking',
  '声调与语调 · 平调': 'Tones & word accents · Level',
  '声调与语调 · 非平调': 'Tones & word accents · Contour',
  '声调与语调 · 调阶与整体走势': 'Tones & word accents · Steps & intonation',
};

export const chineseIPAReference =
  'https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/abs/chart-of-the-international-phonetic-alphabet-in-chinese-2007/372C851EDD231F03709B56339F4DB400';
export const markExplanations: Record<string, string> = {
  清化: '声带振动减弱或消失，口腔调音部位仍由基本符号表示。鼻音也能清化：比较 [n] 与 [n̥]，鼻腔通道仍然开放。有下伸部分的字母可把小圆圈写在上方，如 [ŋ̊]。',
  浊化: '在通常记作清音的构形上标出声带振动。注意清浊与送气是两种不同的维度；浊化不表示发音更用力。',
  送气: '除阻后带有明显的呼气噪声。比较 [t] 与 [tʰ] 时，主要听释放到后续元音之间的气流；浊音后的上标 h 在不同描述传统中也可涉及气声释放。',
  气声性: '声带振动同时伴随较多漏气，听感带有气息。它描述发声方式，可附着于辅音或元音，不等同于单独插入一个 [h]。',
  嘎裂声性: '声门处的振动常较低频或不规则，听感可能有断续的脉冲。它是一种发声方式，不能仅靠舌头位置或低声调判断。',
  鼻化: '软腭降低，使口腔与鼻腔同时参与共鸣。[ẽ] 保留元音的口腔通道，与口腔有闭塞的鼻辅音 [n] 不同。',
  更圆: '相对于基本符号增加圆唇程度。圆唇变化可以涉及嘴角收拢和唇突出；附加符号表示相对差异，并不规定唯一唇形。',
  略展: '相对于基本符号减弱圆唇程度，如 [ɔ̜]。它不必表示完全不圆唇，也不要求舌位随之改变。',
  偏前: '相对于基本符号把调音位置向前移。用于元音时主要比较舌位前后，不表示舌位一定升高。',
  偏后: '相对于基本符号把调音位置向后移。用于元音时可与央化重叠，但偏后本身并不限定移动后的舌位必须处在央部。',
  央化: '使元音在前后维度上向央部靠近，不要求同时向中元音高度移动。开央不圆唇元音可写为 [ä] 或 [ɑ̈]；[ɐ̞] 强调从次开位置降低，[ᴀ] 是中文语言学中使用的记号。',
  中央化: '使元音向元音空间的中央靠近，可能同时改变高低和前后位置。与仅强调前后方向的央化 [◌̈] 区分，例如 [e̽] 可更接近中部。',
  偏高: '元音舌位比基本符号更高、口腔更闭。也可用于辅音，表示狭窄程度增加，如近音 [ɹ] 加符号成为更接近擦音的 [ɹ̝]。',
  偏低: '元音舌位比基本符号更低、口腔更开。用于辅音可表示狭窄程度降低，如 [β̞] 表示双唇近音；[ɐ̞] 可用于记开央元音。',
  舌根偏前: '标出舌根相对前移，常与咽腔扩大有关。舌根运动与舌面前后是不同的调音维度，不能把它直接替换成偏前 [◌̟]。',
  舌根偏后: '标出舌根相对后移，常使咽腔更窄。它描述舌根的状态，不等于所有舌后元音，也不自动等同于咽化。',
  齿化: '舌的接触或狭窄部位移向牙齿，如 [t̪ d̪]。基本 IPA 的 [t d] 可用于齿或齿龈音，精细记音时用该符号消除歧义。',
  舌尖性: '指出主动调音器官是舌尖。它回答“用舌的哪一部分”，而齿音、齿龈音等名称回答“靠近哪一部位”。',
  舌叶性: '指出主动调音器官是舌尖后方的舌叶。舌叶音和舌尖音可具有相近的被动调音部位，但接触面积和舌面形状不同。',
  舌唇: '舌尖或舌叶与上唇形成接触或狭窄，如 [t̼]。不要与下唇靠近上齿的唇齿音混淆。',
  唇化: '在主要调音之外附加唇部圆拢，例如 [tʷ] 仍保留齿龈闭塞。它通常表示同时的次要调音，不一定是先读 [t] 再读 [w]。',
  腭化: '在主要调音之外抬高舌面前部、靠近硬腭，如 [tʲ]。它与调音部位本来就在硬腭的 [c] 不必相同。',
  软腭化: '在主要调音之外抬高舌背、靠近软腭，如 [tˠ]。主调音部位仍须保留，不应简单换成软腭塞音 [k]。',
  咽化: '在主要调音之外附加咽部狭窄，如 [tˤ]。不同语言中的咽部和喉部参与方式可能不同，二维剖面只能展示部分机制。',
  软腭化或咽化:
    '贯穿字母的波形表示软腭化或咽化，常见于暗 l [ɫ]。该记号本身不唯一指定两者中的哪一种，需要结合语言描述。',
  成音节: '表示该音充当音节核心，例如 [n̩]。辅音也能承担音节核心；这个符号不意味着它的调音必须变成舌面元音。',
  不成音节: '表示该元音性质的音不独立充当音节核心，如双元音中的 [e̯]。它描述音节组织，与舌位高低不是同一维度。',
  'r 音色':
    '表示元音具有 r 色彩，如 [ə˞]（也常写作 [ɚ]）。舌尖后卷与舌体隆起都可能产生 r 色彩，不能从记号推导唯一舌形。',
  鼻除阻: '口腔闭塞主要通过降低软腭、打开鼻腔通路而解除，如 [dⁿ]。注意听释放方式，与在完整口腔爆破后另读一个鼻音区分。',
  边除阻: '闭塞通过舌侧通道释放，如 [dˡ]。舌的中央可继续接触，单一矢状面无法完整显示左右两侧的气流。',
  无可听见除阻:
    '表示没有可听见的口腔爆破，如 [d̚]。闭塞仍然存在；它既不是把辅音省略，也不必表示之后永远不解除闭塞。',
  主重音: '写在有主要重音的音节之前。重音通常综合时长、音高、响度和音质线索，不能把它只理解为高声调。',
  次重音: '写在具有次一级重音的音节之前。主次重音表示相对突出程度，而不是固定的分贝差或音高差。',
  长: '表示相对于同一语言或语境中的短音更长，如 [eː]。长度符号不规定毫秒数，也不保证长音恰好是短音的两倍。',
  半长: '表示介于短与长之间的时长，如 [eˑ]。实际时长依语速、重音与语言而变。',
  超短: '表示特别短的音，如 [ĕ]。音质和时长需要分别判断，短促不必等同于中央化。',
  '小（音步）组块':
    '标出较小的韵律分组边界，帮助读者理解节奏和组织。边界可能伴随细微时长或音高变化，不一定有明显静音。',
  '大（语调）组块':
    '标出较大的语调分组边界。与小组块相比层级更高，常涉及较完整的语调轮廓。',
  音节间隔: '点号标出音节边界，如 [ɹi.ækt]。它是分析和记音边界，读出时不必在这里停顿。',
  '连接（间隔不出现）':
    '连结弧表示相邻单位之间不出现通常可能存在的间隔。它用于连续语流，与把两个辅音合写为一个塞擦音的连音符不同。',
  '连音符 · 塞擦音或双重调音':
    '上连音符或下连音符将两个字母作为一个调音单位，如 [t͡s] 先闭塞后摩擦，[k͡p] 表示同时的软腭与双唇闭塞。两个字母不一定代表两个音节或前后独立的辅音。',
  超高: '五度制的最高一级，常记作 [˥] 或双锐音符。这里的高度相对于说话人的调域，不是固定频率。',
  高: '五度制中偏高的一级，可记作 [˦] 或锐音符。平调符号表示大致保持这一调高，不表示加强重音。',
  中: '五度制中的中间一级，可记作 [˧] 或长横。音高相对于当前调域；元音上方的横线在这里表示声调，长音则用 [ː]。',
  低: '五度制中偏低的一级，可记作 [˨] 或重音符。低调与气声、嘎裂声可能共同出现，但记音时属于不同特征。',
  超低: '五度制的最低一级，可记作 [˩] 或双重音符。它标出调高，不要求某一种声带振动方式。',
  升: '表示音高从较低处升向较高处，如 [˩˥]。五度调符能更明确地写出起止高度，附加调号通常概括轮廓。',
  降: '表示音高从较高处降向较低处，如 [˥˩]。下降发生在元音或承载声调的单位内，不是舌位降低。',
  高升: '表示在较高调域内上升的轮廓。附加调号不强制指定唯一的数值；图中五度调符给出一种具体轮廓示例。',
  低升: '表示在较低调域内上升的轮廓。它与一般升调的区别在起点和所处调域，具体高度仍须按语言描述确定。',
  升降: '表示音高先升后降的复合轮廓。三个五度调符依次标出起点、转折和终点；不同语言可能采用不同幅度。',
  降阶: '表示后续调域相对下移。例如两个语言学上同属高调的音节，后一个可以因降阶而发得更低；不同于单个音节内部的降调。',
  升阶: '表示后续调域相对上移。它关乎前后单位之间的调阶变化，不能与单个音节内部的升调互换。',
  整体上升: '表示较长语调单位的整体上升趋势。这个箭头概括语调走势，不规定每个音节的词汇声调。',
  整体下降: '表示较长语调单位的整体下降趋势。即使整体下降，局部音节仍可以有升调或保持自身的词汇声调。',
};

export const markExplanationsEn: Record<string, string> = {
  清化: 'Vocal fold vibration weakens or stops while the oral articulation stays as marked by the base symbol. Nasals can also be devoiced: compare [n] and [n̥], where the nasal port stays open. Letters with descenders may place the ring above, as in [ŋ̊].',
  浊化: 'Marks vocal fold vibration on a posture ordinarily written as voiceless. Voicing and aspiration are separate dimensions; voicing does not mean greater articulatory force.',
  送气: 'Adds an audible puff of breath after release. Comparing [t] and [tʰ] focuses on the airflow between release and the following vowel; superscript h after voiced consonants can also indicate breathy release.',
  气声性: 'Vocal fold vibration accompanied by substantial air leakage, giving a breathy quality. It describes phonation on a consonant or vowel rather than inserting a separate [h].',
  嘎裂声性: 'Glottal vibration that is typically low-frequency or irregular, sometimes heard as discrete pulses. It is a phonation type and cannot be diagnosed from tongue position or low tone alone.',
  鼻化: 'Lowers the velum so oral and nasal cavities resonate together. [ẽ] keeps the oral vowel channel open, unlike a nasal stop [n] with full oral closure.',
  更圆: 'Increases lip rounding relative to the base symbol. Rounding may involve drawing the corners inward and lip protrusion; the diacritic indicates a relative shift rather than one fixed lip shape.',
  略展: 'Reduces lip rounding relative to the base symbol, as in [ɔ̜]. It need not indicate complete unrounding or require the tongue position to shift.',
  偏前: 'Shifts the articulation forward relative to the base symbol. For vowels this mainly concerns frontness rather than raising.',
  偏后: 'Shifts the articulation backward relative to the base symbol. For vowels it can overlap with centralization, though retraction alone does not specify a central target.',
  央化: 'Moves a vowel horizontally toward the central region without requiring a shift to mid height. An open central unrounded vowel may be written [ä] or [ɑ̈]; [ɐ̞] emphasizes lowering from near-open, and [ᴀ] is used in Chinese linguistics.',
  中央化: 'Shifts a vowel toward the center of vowel space, potentially changing both height and backness. Distinct from horizontal centralization [◌̈], e.g. [e̽] moves closer to mid-central.',
  偏高: 'Indicates a higher, closer vowel than the base symbol. On consonants it indicates tighter constriction, e.g. approximant [ɹ] raised toward fricative [ɹ̝].',
  偏低: 'Indicates a lower, more open vowel than the base symbol. On consonants it indicates reduced constriction, e.g. [β̞] for a bilabial approximant; [ɐ̞] may transcribe an open central vowel.',
  舌根偏前: 'Marks an advanced tongue root, typically widening the pharyngeal cavity. Tongue-root movement is distinct from tongue-body frontness and is not interchangeable with [◌̟].',
  舌根偏后: 'Marks a retracted tongue root, typically narrowing the pharynx. It describes tongue-root posture rather than back vowels in general or full pharyngealization.',
  齿化: 'Shifts tongue contact or constriction to the teeth, as in [t̪ d̪]. Bare IPA [t d] cover dental or alveolar places; the diacritic resolves ambiguity in narrow transcription.',
  舌尖性: 'Identifies the tongue tip (apex) as the active articulator, answering which part of the tongue moves rather than which passive region it approaches.',
  舌叶性: 'Identifies the tongue blade (lamina) behind the tip as the active articulator. Laminal and apical consonants can share a passive place while differing in contact area and tongue shape.',
  舌唇: 'Forms contact or constriction between the tongue tip/blade and the upper lip, as in [t̼]. Do not confuse with labiodentals where the lower lip approaches the upper teeth.',
  唇化: 'Adds lip rounding alongside the primary articulation, e.g. [tʷ] retains alveolar closure. It usually denotes simultaneous secondary articulation rather than a sequence [t]+[w].',
  腭化: 'Raises the front of the tongue toward the hard palate alongside the primary articulation, as in [tʲ]. Distinct from a primary palatal stop [c].',
  软腭化: 'Raises the tongue dorsum toward the velum alongside the primary articulation, as in [tˠ]. The primary constriction remains and is not replaced by [k].',
  咽化: 'Adds pharyngeal constriction alongside the primary articulation, as in [tˤ]. Pharyngeal and laryngeal involvement varies across languages; a 2D slice shows only part of it.',
  软腭化或咽化: 'A tilde through a letter indicates velarization or pharyngealization, famously in dark l [ɫ]. The symbol alone does not disambiguate which mechanism dominates.',
  成音节: 'Marks a sound serving as the syllable nucleus, e.g. [n̩]. Consonants can be syllabic without turning into cardinal vowels.',
  不成音节: 'Marks a vowel-like element that does not form its own syllable nucleus, such as [e̯] in a diphthong. This concerns syllable organization rather than tongue height.',
  'r 音色': 'Indicates rhotic (r-colored) quality, as in [ə˞] (also written [ɚ]). Both retroflexed tips and bunched tongues can produce r-coloring, so the symbol does not specify one unique shape.',
  鼻除阻: 'Releases an oral stop by lowering the velum to open the nasal port, as in [dⁿ]. Distinguish this from releasing orally and then pronouncing a separate nasal.',
  边除阻: 'Releases a closure through lateral channels, as in [dˡ]. Central contact may persist; a single midsagittal slice cannot show lateral airflow on both sides.',
  无可听见除阻: 'Indicates no audible oral burst, as in [d̚]. The closure is still formed; it neither omits the consonant nor requires keeping closure forever.',
  主重音: 'Placed before the syllable carrying primary stress. Stress typically blends duration, pitch, loudness, and vowel quality rather than pitch alone.',
  次重音: 'Placed before a syllable with secondary stress. Primary and secondary stress denote relative prominence, not fixed decibel or pitch differences.',
  长: 'Marks greater duration than a corresponding short segment in the same language or context, e.g. [eː]. It does not specify milliseconds or an exact 2:1 ratio.',
  半长: 'Marks intermediate length between short and long, as in [eˑ]. Actual duration depends on speech rate, stress, and language.',
  超短: 'Marks an especially brief segment, as in [ĕ]. Quality and duration are distinct dimensions; brevity does not require centralization.',
  '小（音步）组块': 'Marks a minor prosodic phrasing boundary that clarifies rhythm and grouping. It may involve subtle lengthening or pitch cues rather than silence.',
  '大（语调）组块': 'Marks a major intonation group boundary, higher in hierarchy than a minor break and typically aligned with a fuller intonational contour.',
  音节间隔: 'Marks a syllable boundary, as in [ɹi.ækt]. It is an analytical transcription boundary and need not be pronounced as a pause.',
  '连接（间隔不出现）': 'Indicates the absence of a potential break between adjacent units in connected speech, distinct from tie bars joining an affricate or double articulation.',
  '连音符 · 塞擦音或双重调音': 'A tie bar above or below links two letters into a single articulatory unit, such as [t͡s] (closure then frication) or [k͡p] (simultaneous velar and bilabial closures).',
  超高: 'Highest level in the five-level Chao scale, written [˥] or double acute accent. Relative to the speaker’s pitch range, not a fixed frequency.',
  高: 'High level pitch, written [˦] or acute accent. Indicates steady height without implying extra stress.',
  中: 'Mid level pitch, written [˧] or macron. Relative to the speaker’s range; the macron marks tone here, whereas length uses [ː].',
  低: 'Low level pitch, written [˨] or grave accent. Low tone may co-occur with breathy or creaky phonation, which are transcribed separately.',
  超低: 'Lowest level in the five-level scale, written [˩] or double grave accent. Marks pitch height without requiring a particular phonation type.',
  升: 'Indicates pitch rising from low to high, e.g. [˩˥]. Tone letters specify start and end levels more explicitly than combining accents.',
  降: 'Indicates pitch falling from high to low, e.g. [˥˩]. Pitch drops across the tone-bearing unit; tongue height does not.',
  高升: 'Indicates a rising contour within the upper pitch range. Combining accents generalize the contour while tone letters show one concrete realization.',
  低升: 'Indicates a rising contour within the lower pitch range. It differs from a general rise in starting level and register; exact values are language-specific.',
  升降: 'Indicates a complex rise-then-fall contour. Three tone letters mark onset, peak, and offset; magnitude varies across languages.',
  降阶: 'Marks downward shifting of the following pitch register. Two phonologically high syllables can have the second lower due to downstep; distinct from a falling tone inside one syllable.',
  升阶: 'Marks upward shifting of the following pitch register between units, distinct from a rising contour inside a single syllable.',
  整体上升: 'Marks an overall rising trend across a larger intonational phrase without overriding lexical tones on individual syllables.',
  整体下降: 'Marks an overall falling trend across a larger intonational phrase; individual syllables may still carry rising or level lexical tones.',
};

export function markName(name: string, locale: Locale) {
  return termParts(locale, name, markEnglish[name] ?? name);
}

export function markGroupTitle(title: string, locale: Locale) {
  return termParts(locale, title, markGroupEnglish[title] ?? title);
}

export function markExplanation(name: string, locale: Locale): string {
  if (locale === 'en') return markExplanationsEn[name] ?? markExplanations[name] ?? '';
  return markExplanations[name] ?? '';
}

export function markExample(example: string, locale: Locale): string {
  if (locale !== 'en') return example;
  return example
    .replaceAll('（齿龈擦音）', ' (alveolar fricative)')
    .replaceAll('（双唇近音）', ' (bilabial approximant)');
}

export function referenceForMark(symbol: string) {
  const keys = symbol
    .split(' / ')
    .map((s) =>
      s.replaceAll('◌', '').replaceAll('\u034f', '').normalize('NFD').trim(),
    );
  const records = keys
    .map((k) => ipaReferenceAudio[k])
    .filter((r) => r !== undefined);
  return {
    ipaNumber: [...new Set(records.map((r) => r.ipaNumber))]
      .filter(Boolean)
      .join(' / '),
    clips: records
      .flatMap((r) => r.clips)
      .filter((clip, i, all) => all.findIndex((c) => c.url === clip.url) === i),
  };
}
