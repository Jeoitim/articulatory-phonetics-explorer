import type { Manner } from '../domain/phonetics';

export const coreArticulationEn: Record<Manner, string> = {
  plosive:
    'Forms a complete closure that briefly blocks oral airflow, then releases it. Pressure buildup during closure is highlighted qualitatively.',
  nasal:
    'Forms an oral closure while lowering the velum to open the velopharyngeal port. Exhaled air flows out through the nasal cavity.',
  fricative:
    'Brings the active articulator close to the passive place to form a narrow channel. Airflow creates turbulent frication noise; the 2D gap is schematic.',
  approximant:
    'Approaches the target place while keeping a wider channel, typically without sustained audible frication.',
  'lateral-approximant':
    'The tongue tip contacts the alveolar ridge centrally while air escapes along one or both sides. Use the top view to inspect lateral channels.',
  trill:
    'Airflow drives repeated contact and separation between the active articulator and its target. The animation is a simplified periodic cycle, not active muscular tapping.',
  tap: 'The active articulator briefly contacts the target once and immediately pulls away. It differs from a trill in timing, not just static posture.',
  'lateral-fricative':
    'Central obstruction forces air through narrow lateral channels, producing frication.',
  affricate:
    'Begins with a complete closure and releases into a sustained fricative stage; both phases form one continuous articulation.',
};

export const extendedArticulationEn: Record<Manner, string> = {
  plosive:
    'Forms a complete closure that blocks outgoing airflow, then releases contact.',
  nasal:
    'Maintains an oral closure while lowering the velum so airflow exits through the nose.',
  trill:
    'Airflow drives periodic contact and separation of the articulators; shown in slow motion.',
  tap: 'The active articulator makes one rapid contact with the target and separates immediately.',
  fricative:
    'Maintains a narrow channel producing continuous frication; real noise depends on the 3D constriction.',
  'lateral-fricative':
    'Central contact with narrow lateral channels generating frication; check the top view alongside.',
  approximant:
    'Approaches the target while keeping an open channel without sustained frication.',
  'lateral-approximant':
    'Central contact with open lateral channels; a midsagittal slice alone cannot show this difference.',
  affricate:
    'Forms a closure and releases into sustained frication at roughly the same place.',
};

export const coreExamplesEn: Record<string, string[]> = {
  p: [
    'English spin has an unaspirated p; Mandarin p is typically aspirated and not directly equivalent.',
  ],
  b: [
    'French beau; Mandarin pinyin b is usually voiceless unaspirated rather than [b].',
  ],
  m: ['English moon; initial consonant in Mandarin 妈 mā.'],
  t: ['English stay; French t is often more dental.'],
  d: ['English day; Mandarin pinyin d is typically voiceless unaspirated.'],
  n: [
    'English no; the exact contact location shifts with language and adjacent sounds.',
  ],
  s: ['English see; Mandarin s. Apical and laminal realizations vary.'],
  z: ['English zoo; French zéro. Mandarin pinyin z is an affricate.'],
  l: ['Clear l in English light; syllable-final English l is often velarized.'],
  ɹ: [
    'English red has bunched and retroflex variants; one teaching posture is shown here.',
  ],
  ʃ: [
    'English · ship [ʃɪp]',
    'French · chat [ʃa]',
    'Mandarin sh is usually transcribed [ʂ], not [ʃ].',
  ],
  ʒ: ['Middle consonant in English vision; French jour.'],
  ɾ: ['Spanish pero; flapped t in some American English words like city.'],
  r: ['Spanish perro; contrasts with the single-contact tap in pero.'],
  j: ['English yes; German ja. Not the English letter j.'],
  k: ['Unaspirated k in English skin; contact shifts with the following vowel.'],
  ɡ: ['English go; Mandarin pinyin g is typically voiceless unaspirated.'],
  ŋ: ['English sing; final consonant in Mandarin ang and eng.'],
  x: [
    'German Bach; some dialects of Spanish jota (others are uvular or glottal).',
  ],
  f: ['English fine; Mandarin f.'],
  v: ['English very; French vous.'],
  θ: ['English thin; Castilian Spanish c in cinco.'],
  ð: [
    'English this; intervocalic Spanish d is often a more open approximant.',
  ],
  h: ['English hat; the oral shape of [h] adapts to surrounding vowels.'],
};

export const additionalExamplesEn: Record<string, string> = {
  ʈ: 'Hindi ट; retroflexion varies by language and need not be strongly curled.',
  ɖ: 'Hindi ड; contrasts in place with dental द.',
  c: 'Hungarian ty is often analyzed as a palatal stop, sometimes released with light frication.',
  ɟ: 'Hungarian gy; do not equate with English letter j.',
  q: 'Standard Arabic ق; regional dialects may use other realizations.',
  ɢ: 'No verified word example yet. Compare the reference recording with velar [ɡ].',
  ʔ: 'Arabic hamza; glottal onset before some German initial vowels.',
  ɱ: 'In English emphasis, the nasal may assimilate to labiodental before [f].',
  ɳ: 'Hindi ण; distinct from dental or alveolar nasals.',
  ɲ: 'Spanish ñ in año; French gn in agneau.',
  ɴ: 'Some Japanese moraic nasals approach a uvular closure, though not in every context.',
  ʙ: 'Used in a small number of languages; no verified word example listed yet.',
  ʀ: 'One possible realization of r in German and French.',
  ⱱ: 'Found in several Central African languages; shown as a brief single contact of the lower lip.',
  ɽ: 'Hindi ड़; distinguished from stops by dynamic timing, not static posture alone.',
  ɸ: 'Common initial consonant in Japanese ふ; the following vowel shapes the lips.',
  β: 'Intervocalic Spanish b is often more open, [β̞], rather than a full fricative.',
  ʂ: 'Mandarin sh is usually transcribed [ʂ]; apical realizations need not curl far back.',
  ʐ: 'Some realizations of Mandarin r are close to this, though approximant forms also occur.',
  ç: 'German ich; contrasts with the more retracted fricative in Bach.',
  ʝ: 'Some realizations of Spanish y; often more open in running speech.',
  ɣ: 'Intervocalic Spanish g is commonly a more open approximant [ɣ̞].',
  χ: 'Some German ach and Dutch g realizations are uvular.',
  ʁ: 'Common type of French r; voicing and constriction vary by context.',
  ħ: 'Arabic ح; actual articulation typically engages the lower pharynx and epiglottis.',
  ʕ: 'Arabic ع; often realized as an approximant or complex laryngeal constriction.',
  ɦ: 'Czech h; commonly involves breathy voice rather than simple modal voicing on [h].',
  ɬ: 'Welsh ll; air passes through narrow lateral channels.',
  ɮ: 'Some realizations of Mongolian л are voiced lateral fricatives.',
  ʋ: 'Finnish v is often a labiodental approximant.',
  ɻ: 'One realization of English r; bunched tongue shapes also exist.',
  ɰ: 'No verified word example yet. Differs from [w] by lacking lip rounding.',
  ɭ: 'Tamil ள; distinct from the alveolar lateral approximant.',
  ʎ: 'Italian gli in figlio; traditional ll in some Spanish dialects.',
  ʟ: 'No verified word example yet. Distinct from velarized alveolar [ɫ].',
  ɧ: 'Swedish sj-sound shows wide regional and individual variation. One posterior approximation is shown, not a fixed canonical double articulation.',
  w: 'English we; combines lip rounding with raising the tongue dorsum toward the velum.',
  ʍ: 'Contrasts which and witch in some English accents; exact manner analysis varies.',
  ɥ: 'French huit; combines lip rounding with a palatal approximation.',
  ɕ: 'Mandarin x; differs from [ʃ] in tongue-body shaping and palatal raising.',
  ʑ: 'Polish ź; not simply a voiced copy of Mandarin x.',
  ɫ: 'Dark l in English feel; retains alveolar contact with added posterior raising.',
  ɺ: 'Some realizations of Japanese r show lateral flap qualities.',
  ʜ: 'No verified word example yet; lower pharyngeal and epiglottal structures narrow the tract.',
  ʢ: 'Some realizations involve trilling; IPA category name retained despite individual variation.',
  ʡ: 'No verified word example yet. Epiglottal closure cannot be reduced to tongue-tip contact.',
  't͡s': 'Mandarin z is a voiceless unaspirated alveolar affricate.',
  'd͡z': 'No verified word example yet; compare with the reference recording.',
  't͡ʃ': 'English church; aspiration and context vary.',
  'd͡ʒ': 'English judge.',
  't͡ɕ': 'Mandarin j; aspiration contrast is normally shown with diacritics.',
  'd͡ʑ': 'No verified word example yet; compare with the reference recording.',
  'ʈ͡ʂ': 'Mandarin zh; distinct from palato-alveolar [t͡ʃ].',
  'ɖ͡ʐ': 'No verified word example yet; compare with the reference recording.',
};
