/**
 * A piece of a text, and whether it is one of the words found.
 */
export interface TextPiece {
  text: string;
  found: boolean;
}

/** How much text stands before the first word found, in characters. */
const LEAD = 40;

/** The longest excerpt, in characters. */
const LENGTH = 180;

/**
 * Splits a text around the words found, which can also be the beginning of longer ones.
 */
export function markWords(text: string, words: readonly string[]): TextPiece[] {
  if (words.length === 0) {
    return [{ text, found: false }];
  }
  return text
    .split(wordsPattern(words))
    .map((piece, index) => ({ text: piece, found: index % 2 === 1 }))
    .filter((piece) => piece.text !== '');
}

/**
 * Cuts the part of a text around the first word found, at the spaces between words.
 */
export function excerptAround(text: string, words: readonly string[]): string {
  const first = words.length > 0 ? Math.max(0, text.search(wordsPattern(words))) : 0;
  const start = first <= LEAD ? 0 : text.indexOf(' ', first - LEAD) + 1;
  // A word longer than the lead has no space before it: the excerpt starts with the word itself.
  const from = start > first ? first : start;
  const last = text.lastIndexOf(' ', from + LENGTH);
  const to = text.length <= from + LENGTH ? text.length : last > from ? last : from + LENGTH;
  return `${from > 0 ? '… ' : ''}${text.slice(from, to)}${to < text.length ? ' …' : ''}`;
}

/**
 * Matches the words, the longest first, where a word begins.
 */
function wordsPattern(words: readonly string[]): RegExp {
  const alternatives = [...words]
    .sort((first, second) => second.length - first.length)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![\\p{L}\\p{N}])(${alternatives.join('|')})`, 'giu');
}
