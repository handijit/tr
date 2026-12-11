import { assertString } from "../helpers/assert.helper";
import { lowerTr, upperTr } from "../helpers/turkish-case.helper";

// A letter that starts a word: nothing before it, or something that is not a letter, a digit, a
// combining mark (a decomposed "ü" must not split its word) or an apostrophe ("Ankara'da").
const WORD_START = /(?<![\p{L}\p{N}\p{M}'\u2019])\p{L}/gu;

/** Capitalizes every word with Turkish rules: "ığdır İL'DE" → "Iğdır İl'de". The rest is lower-cased. */
const toTitleTr = (text: string): string =>
  lowerTr(assertString(text, "toTitleTr", "text")).replace(
    WORD_START,
    (letter) => upperTr(letter)
  );

export default toTitleTr;
