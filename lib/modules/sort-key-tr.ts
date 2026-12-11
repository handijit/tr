import { assertString } from "../helpers/assert.helper";
import { lowerTr } from "../helpers/turkish-case.helper";

// The key mirrors Intl.Collator("tr"), which compareTr uses, in the three levels of Unicode
// collation: every character's primary weight (which letter), then the accents (secondary), then
// the case (tertiary). The tables hold the characters whose weights were read from that collator;
// anything else gets a stable place of its own.

// Primary order: whitespace, punctuation and symbols, digits, then the 32 letters (q, w, x included).
const PRIMARIES =
  "\t\n\v\f\r\u0085\u2028\u2029 _-\u2010\u2013\u2014,;:!¡?¿.·'‹›\"«»()[]{}§¶@*/\\&#%•`^°©®+±÷×<=>¬|¦~\u2212¢$£¥€₺" +
  "0123456789abcçdefgğhıijklmnoöpqrsştuüvwxyz";

// Secondary order after the plain character: typographic quotes, then the accents that Latin
// letters decompose into (acute first, as the collator has them).
const SECONDARIES =
  "\u2018\u2019\u201a\u201c\u201d\u201e" +
  "\u0301\u0300\u0306\u0302\u030c\u030a\u0308\u030b\u0303\u0307\u0327\u0328\u0304";

type Variant = readonly [base: string, accent: string, caseLike: boolean];

// Characters the collator weighs as another one plus an accent-like and/or a case-like difference.
const VARIANTS: Readonly<Record<string, Variant>> = {
  "\u00a0": [" ", "", true],
  "\u00b9": ["1", "", true],
  "\u00b2": ["2", "", true],
  "\u00b3": ["3", "", true],
  "\u2018": ["'", "\u2018", false],
  "\u2019": ["'", "\u2019", false],
  "\u201a": ["'", "\u201a", false],
  "\u201c": ['"', "\u201c", false],
  "\u201d": ['"', "\u201d", false],
  "\u201e": ['"', "\u201e", false],
  "\u2011": ["\u2010", "", true],
};

// Turkish letters that NFD splits into a base letter and a mark collate as one letter, and so does
// "İ" (I + dot above): lower-case base letter → [the mark, the letter they make].
const CONTRACTIONS: Readonly<
  Record<string, readonly [mark: string, letter: string]>
> = {
  c: ["\u0327", "ç"],
  s: ["\u0327", "ş"],
  g: ["\u0306", "ğ"],
  o: ["\u0308", "ö"],
  u: ["\u0308", "ü"],
  "\u0131": ["\u0307", "i"],
};

// Inclusive code point ranges the collator ignores completely: controls, soft hyphen, zero-width
// and direction marks, the byte order mark.
const IGNORABLE_RANGES = [
  0x00, 0x08, 0x0e, 0x1f, 0x7f, 0x84, 0x86, 0x9f, 0xad, 0xad, 0x34f, 0x34f,
  0x200b, 0x200f, 0x202a, 0x202e, 0x2060, 0x2064, 0x2066, 0x206f, 0xfeff,
  0xfeff,
];

const MARK = /^\p{M}$/u;

// Weights are written as characters from U+0100 up, and the levels are joined by "!", which sorts
// below every weight: a key that runs out first sorts first. No key holds a control character,
// a space or a surrogate, so code unit, code point and UTF-8 byte order all agree.
const WEIGHT_BASE = 0x100;
const LEVEL_SEPARATOR = "!";

const weight = (rank: number): string =>
  String.fromCharCode(WEIGHT_BASE + rank);

const COMMON = weight(0);
const VARIANT = weight(1);
const OTHER_PRIMARY = weight(PRIMARIES.length);
const OTHER_SECONDARY = weight(SECONDARIES.length + 1);

/** A character outside the tables: after every known weight, ordered by code point (fixed width). */
const byCodePoint = (lead: string, character: string): string => {
  const codePoint = character.codePointAt(0) as number;
  return lead + weight(codePoint >> 8) + weight(codePoint & 0xff);
};

const isIgnorable = (character: string): boolean => {
  const codePoint = character.codePointAt(0) as number;
  for (let i = 0; i < IGNORABLE_RANGES.length; i += 2) {
    if (
      codePoint >= IGNORABLE_RANGES[i]! &&
      codePoint <= IGNORABLE_RANGES[i + 1]!
    )
      return true;
  }
  return false;
};

const isMark = (character: string): boolean =>
  !isIgnorable(character) && MARK.test(character);

// The canonical combining class of a known accent: the cedilla and ogonek attach below, the rest above.
const combiningClass = (mark: string): number =>
  mark === "\u0327" || mark === "\u0328" ? 202 : 230;

/**
 * Finds the mark that joins the letter before `start` into a Turkish letter. As in Unicode collation
 * it may sit behind other marks, unless one of them shares its combining class (or has a class the
 * table does not know) and so blocks it.
 */
const findMark = (
  characters: string[],
  start: number,
  target: string
): number => {
  const targetClass = combiningClass(target);
  for (let i = start; i < characters.length && isMark(characters[i]!); i++) {
    const mark = characters[i]!;
    if (mark === target) return i;
    if (!SECONDARIES.includes(mark) || combiningClass(mark) === targetClass)
      return -1;
  }
  return -1;
};

/**
 * Builds a key whose plain binary order is compareTr's order: sortKeyTr(a) < sortKeyTr(b) exactly when
 * compareTr(a, b) < 0, for the characters the tables know. Store it to sort in SQL ("ORDER BY name_sort").
 */
const sortKeyTr = (text: string): string => {
  assertString(text, "sortKeyTr", "text");
  // Decomposed, so "ç" and "c" + cedilla, or an accent typed either way, weigh the same.
  const characters = Array.from(text.normalize("NFD"));
  let primary = "";
  let secondary = "";
  let tertiary = "";

  for (let i = 0; i < characters.length; i++) {
    const character = characters[i]!;
    if (character === "" || isIgnorable(character)) continue;

    if (MARK.test(character)) {
      const rank = SECONDARIES.indexOf(character);
      secondary +=
        rank >= 0 ? weight(rank + 1) : byCodePoint(OTHER_SECONDARY, character);
      tertiary += COMMON;
      continue;
    }

    if (Object.hasOwn(VARIANTS, character)) {
      const [base, accent, caseLike] = VARIANTS[character]!;
      primary += weight(PRIMARIES.indexOf(base));
      secondary +=
        accent === "" ? COMMON : weight(SECONDARIES.indexOf(accent) + 1);
      tertiary += caseLike ? VARIANT : COMMON;
      continue;
    }

    let lower = lowerTr(character);
    // "I" lower-cases to "ı" and "İ" (I + dot above) joins into "i": both are upper case.
    const caseWeight = lower === character ? COMMON : VARIANT;
    // Only a capital "I" joins a dot above; a written "ı" with a dot above stays "ı" with an accent.
    if (character !== "\u0131" && Object.hasOwn(CONTRACTIONS, lower)) {
      const [mark, letter] = CONTRACTIONS[lower]!;
      const joined = findMark(characters, i + 1, mark);
      if (joined >= 0) {
        lower = letter;
        characters[joined] = "";
      }
    }
    const rank = PRIMARIES.indexOf(lower);
    primary += rank >= 0 ? weight(rank) : byCodePoint(OTHER_PRIMARY, lower);
    secondary += COMMON;
    tertiary += caseWeight;
  }

  return primary + LEVEL_SEPARATOR + secondary + LEVEL_SEPARATOR + tertiary;
};

export default sortKeyTr;
