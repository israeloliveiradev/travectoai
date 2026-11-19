const DIACRITICS = /[\u0300-\u036f]/g;
const NON_WORD_CHARACTERS = /[^\p{L}\p{N}]+/gu;
const LATIN_LETTER = /[a-z]/;

export function normalizePlaceName(text: string): string {
  return text.normalize('NFD').replace(DIACRITICS, '').toLowerCase().replace(NON_WORD_CHARACTERS, ' ').trim();
}

export function tokenizePlaceName(text: string): string[] {
  const normalized = normalizePlaceName(text);
  return normalized ? normalized.split(' ') : [];
}

export function findAliasPositions(normalizedText: string, alias: string): number[] {
  const normalizedAlias = normalizePlaceName(alias);
  if (!normalizedAlias) return [];

  const usesWordBoundaries = LATIN_LETTER.test(normalizedAlias);
  const haystack = usesWordBoundaries ? ` ${normalizedText} ` : normalizedText;
  const needle = usesWordBoundaries ? ` ${normalizedAlias} ` : normalizedAlias;

  const positions: number[] = [];
  let fromIndex = 0;
  while (fromIndex <= haystack.length) {
    const index = haystack.indexOf(needle, fromIndex);
    if (index === -1) break;
    positions.push(index);
    fromIndex = index + 1;
  }
  return positions;
}
