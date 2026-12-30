export interface Vowel {
  symbol: string;
  height: number; // 0 close, 1 open; conventional chart coordinates, not millimetres.
  backness: number; // 0 front, 1 back.
  rounding: number;
  zh: string;
  en: string;
  apical?: 'front' | 'retroflex';
  example?: string;
  exampleEn?: string;
}
const rows: [string, number, number, number, string, string][] = [
  ['i', 0, 0, 0, '闭前不圆唇', 'Close front unrounded'],
  ['y', 0, 0, 1, '闭前圆唇', 'Close front rounded'],
  ['ɨ', 0, 0.5, 0, '闭央不圆唇', 'Close central unrounded'],
  ['ʉ', 0, 0.5, 1, '闭央圆唇', 'Close central rounded'],
  ['ɯ', 0, 1, 0, '闭后不圆唇', 'Close back unrounded'],
  ['u', 0, 1, 1, '闭后圆唇', 'Close back rounded'],
  ['ɪ', 1 / 6, 0.18, 0, '次闭次前不圆唇', 'Near-close near-front unrounded'],
  ['ʏ', 1 / 6, 0.18, 1, '次闭次前圆唇', 'Near-close near-front rounded'],
  ['ʊ', 1 / 6, 0.82, 1, '次闭次后圆唇', 'Near-close near-back rounded'],
  ['e', 1 / 3, 0, 0, '半闭前不圆唇', 'Close-mid front unrounded'],
  ['ø', 1 / 3, 0, 1, '半闭前圆唇', 'Close-mid front rounded'],
  ['ɘ', 1 / 3, 0.5, 0, '半闭央不圆唇', 'Close-mid central unrounded'],
  ['ɵ', 1 / 3, 0.5, 1, '半闭央圆唇', 'Close-mid central rounded'],
  ['ɤ', 1 / 3, 1, 0, '半闭后不圆唇', 'Close-mid back unrounded'],
  ['o', 1 / 3, 1, 1, '半闭后圆唇', 'Close-mid back rounded'],
  ['ə', 0.5, 0.5, 0, '央中', 'Mid central'],
  ['ɛ', 2 / 3, 0, 0, '半开前不圆唇', 'Open-mid front unrounded'],
  ['œ', 2 / 3, 0, 1, '半开前圆唇', 'Open-mid front rounded'],
  ['ɜ', 2 / 3, 0.5, 0, '半开央不圆唇', 'Open-mid central unrounded'],
  ['ɞ', 2 / 3, 0.5, 1, '半开央圆唇', 'Open-mid central rounded'],
  ['ʌ', 2 / 3, 1, 0, '半开后不圆唇', 'Open-mid back unrounded'],
  ['ɔ', 2 / 3, 1, 1, '半开后圆唇', 'Open-mid back rounded'],
  ['æ', 5 / 6, 0, 0, '次开前不圆唇', 'Near-open front unrounded'],
  ['ɐ', 5 / 6, 0.5, 0, '次开央', 'Near-open central'],
  ['a', 1, 0, 0, '开前不圆唇', 'Open front unrounded'],
  ['ɶ', 1, 0, 1, '开前圆唇', 'Open front rounded'],
  ['ɑ', 1, 1, 0, '开后不圆唇', 'Open back unrounded'],
  ['ɒ', 1, 1, 1, '开后圆唇', 'Open back rounded'],
];
export const vowels: Vowel[] = rows.map(
  ([symbol, height, backness, rounding, zh, en]) => ({
    symbol,
    height,
    backness,
    rounding,
    zh: zh + '元音',
    en: en + ' vowel',
  }),
);
export const apicalVowels: Vowel[] = [
  {
    symbol: 'ɿ',
    height: 0,
    backness: 0,
    rounding: 0,
    zh: '舌尖前元音',
    en: 'Anterior apical vowel',
    apical: 'front',
    example: '资 zī · 次 cì · 思 sī',
    exampleEn: 'Mandarin 资 zī · 次 cì · 思 sī',
  },
  {
    symbol: 'ʅ',
    height: 0,
    backness: 0.3,
    rounding: 0,
    zh: '舌尖后元音',
    en: 'Retroflex apical vowel',
    apical: 'retroflex',
    example: '知 zhī · 吃 chī · 诗 shī · 日 rì',
    exampleEn: 'Mandarin 知 zhī · 吃 chī · 诗 shī · 日 rì',
  },
];
export function vowelChartPoint(height: number, backness: number) {
  const left = 80 + 150 * height;
  return { x: left + (440 - left) * backness, y: 45 + 300 * height };
}
