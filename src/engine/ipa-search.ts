import { apicalVowels, vowels, type Vowel } from '../data/vowels';
import type { Consonant } from '../domain/phonetics';

// Treat a code point as a whole character. U+0063 should not find [ç].
export function ipaQuery(input: string) {
  const query = input
    .trim()
    .replace(/^\[(.+)\]$/u, '$1')
    .normalize('NFC');
  if (!/^u\+/i.test(query)) return query;
  const tokens = query.split(/\s+/);
  if (tokens.length > 16 || !tokens.every((t) => /^u\+[a-f\d]{1,6}$/i.test(t)))
    return query;
  const points = tokens.map((t) => parseInt(t.slice(2), 16));
  return points.every((n) => n <= 0x10ffff && (n < 0xd800 || n > 0xdfff))
    ? String.fromCodePoint(...points).normalize('NFC')
    : query;
}

function withoutTie(symbol: string) {
  return symbol.replace(/[\u0361\u035c]/gu, '');
}

export function findConsonants(sounds: readonly Consonant[], input: string) {
  const query = ipaQuery(input);
  if (!query) return sounds;
  // Single IPA letters like [s] occur in many English names. Prefer the
  // actual symbol, including tied spellings such as [t͜ɕ] and [t͡ɕ].
  const bare = withoutTie(query);
  const exact = sounds.filter(
    (s) => s.symbol === query || (bare && withoutTie(s.symbol) === bare),
  );
  if (exact.length) return exact;
  if ([...vowels, ...apicalVowels].some((v) => v.symbol === query)) return [];
  if (/^u\+/i.test(input.trim())) return [];
  const words = query.toLowerCase().split(/\s+/);
  return sounds.filter((s) => {
    const text = (s.zh + ' ' + s.name).toLowerCase();
    return (
      s.symbol.includes(query) || words.every((word) => text.includes(word))
    );
  });
}

export function vowelName(v: Vowel) {
  if (v.apical)
    return v.apical === 'front'
      ? 'Anterior apical vowel'
      : 'Retroflex apical vowel';
  if (v.symbol === 'ə') return 'Mid central vowel (schwa)';
  const aperture = [
    'close',
    'near-close',
    'close-mid',
    'mid',
    'open-mid',
    'near-open',
    'open',
  ][Math.round(v.height * 6)];
  const position =
    v.backness === 0
      ? 'front'
      : v.backness === 1
        ? 'back'
        : v.backness === 0.5
          ? 'central'
          : v.backness < 0.5
            ? 'near-front'
            : 'near-back';
  return [
    aperture,
    position,
    v.rounding ? 'rounded' : 'unrounded',
    'vowel',
  ].join(' ');
}

export function findVowels(input: string) {
  const query = ipaQuery(input);
  if (!query) return [];
  return [...vowels, ...apicalVowels].filter((v) => {
    if (v.symbol === query) return true;
    if (/^u\+/i.test(input.trim()) || /^[a-z]$/i.test(query)) return false;
    const name = vowelName(v).toLowerCase().replaceAll('-', ' ');
    const words = query.toLowerCase().replaceAll('-', ' ').split(/\s+/);
    return (
      v.zh.includes(query) ||
      words.every((word) => name.split(' ').includes(word))
    );
  });
}
