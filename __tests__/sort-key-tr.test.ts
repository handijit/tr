import { describe, expect, test } from "vitest";

import compareTr from "../lib/modules/compare-tr";
import sortKeyTr from "../lib/modules/sort-key-tr";

/** Plain binary order, as a database compares a key column. */
const compareKeys = (a: string, b: string): number =>
  a < b ? -1 : a > b ? 1 : 0;

const byKey = (a: string, b: string): number =>
  compareKeys(sortKeyTr(a), sortKeyTr(b));

/** A small seeded generator (mulberry32), so a failure reproduces. */
const createRandom = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

const ACCENTS =
  "\u0301\u0300\u0306\u0302\u030c\u030a\u0308\u030b\u0303\u0307\u0327\u0328\u0304";
const ACCENTED_LETTER = new RegExp(`^[A-Za-z][${ACCENTS}]+$`);

/** Every precomposed Latin letter that decomposes into a plain letter and the accents the key knows. */
const accentedLetters = (): string[] => {
  const letters: string[] = [];
  for (const [from, to] of [
    [0xc0, 0x24f],
    [0x1e00, 0x1eff],
  ] as const) {
    for (let codePoint = from; codePoint <= to; codePoint++) {
      const letter = String.fromCodePoint(codePoint);
      if (ACCENTED_LETTER.test(letter.normalize("NFD"))) letters.push(letter);
    }
  }
  return letters;
};

const ascii = Array.from({ length: 128 }, (_, code) =>
  String.fromCharCode(code)
);

/** The characters the key promises to order exactly as compareTr does. */
const COVERED = [
  ...ascii,
  ..."ıİçÇğĞöÖşŞüÜâÂîÎûÛ",
  ..."\u00a0\u00b9\u00b2\u00b3\u2018\u2019\u201a\u201c\u201d\u201e\u2010\u2011",
  ..."\u2013\u2014¡¿·‹›«»§¶•°©®±÷×¬¦\u2212¢£¥€₺",
  ...ACCENTS,
  ..."\u00ad\u200b\u200d\u200e\u202a\u2060\u2066\ufeff\u034f\u0085\u2028\u2029",
  ...accentedLetters(),
  "I\u0307",
];

const randomText = (
  random: () => number,
  alphabet: readonly string[],
  maxLength: number
): string => {
  let text = "";
  const length = Math.floor(random() * (maxLength + 1));
  for (let i = 0; i < length; i++)
    text += alphabet[Math.floor(random() * alphabet.length)];
  return text;
};

/** A near copy of a text: an accent, a case change or an ignorable character apart, to reach the lower levels. */
const mutate = (random: () => number, text: string): string => {
  const characters = Array.from(text);
  const at = Math.floor(random() * (characters.length + 1));
  const pick = random();
  if (pick < 0.25)
    characters.splice(at, 0, ACCENTS[Math.floor(random() * ACCENTS.length)]!);
  else if (pick < 0.5) characters.splice(at, 0, "\u200b");
  else if (pick < 0.75 && at < characters.length) {
    const character = characters[at]!;
    characters[at] =
      character === character.toLowerCase()
        ? character.toUpperCase()
        : character.toLowerCase();
  } else
    characters.splice(at, 0, COVERED[Math.floor(random() * COVERED.length)]!);
  return characters.join("");
};

describe("sortKeyTr", () => {
  test("should sort in Turkish alphabetical order", () => {
    expect(["d", "ç", "c", "i", "ı", "h", "ş", "s", "z"].sort(byKey)).toEqual([
      "c",
      "ç",
      "d",
      "h",
      "ı",
      "i",
      "s",
      "ş",
      "z",
    ]);
    expect(
      ["Zeynep", "Çiğdem", "Ceren", "Ömer", "Oya", "Iğdır", "İzmir"].sort(byKey)
    ).toEqual(["Ceren", "Çiğdem", "Iğdır", "İzmir", "Oya", "Ömer", "Zeynep"]);
  });

  test("should match the README examples", () => {
    expect(sortKeyTr("Çivi") > sortKeyTr("Cetvel")).toBe(true);
    expect(sortKeyTr("ılık") < sortKeyTr("iğne")).toBe(true);
  });

  test("should let letters decide first, then accents, then case (lower case first)", () => {
    expect(["kâr", "Kar", "kara", "kar"].sort(byKey)).toEqual([
      "kar",
      "Kar",
      "kâr",
      "kara",
    ]);
  });

  test("should put spaces and punctuation before digits and digits before letters", () => {
    expect(["a", "1", "-", " ", "_"].sort(byKey)).toEqual([
      " ",
      "_",
      "-",
      "1",
      "a",
    ]);
    expect(["ab", "a b", "a-b"].sort(byKey)).toEqual(["a b", "a-b", "ab"]);
  });

  test("should give the same key to canonically equivalent and ignorable-only differences", () => {
    expect(sortKeyTr("c\u0327")).toBe(sortKeyTr("ç"));
    expect(sortKeyTr("I\u0307")).toBe(sortKeyTr("İ"));
    expect(sortKeyTr("a\u200bb\u00ad")).toBe(sortKeyTr("ab"));
  });

  test("should keep a dotless i with a dot above apart from i", () => {
    expect(byKey("ı\u0307", "i")).toBeLessThan(0);
    expect(byKey("ı\u0307", "ı")).toBeGreaterThan(0);
  });

  test("should join a Turkish letter across a mark of another class only", () => {
    // NFD puts the ogonek (below) before the breve (above): "ğ" with an ogonek is still "ğ".
    expect(byKey("g\u0328\u0306", "h")).toBeLessThan(0);
    expect(byKey("g\u0328\u0306", "g\u0328")).toBeGreaterThan(0);
    // An acute (above) before the diaeresis (above) blocks it: this is "o" with two accents.
    expect(byKey("o\u0301\u0308", "ö")).toBeLessThan(0);
    // An ogonek blocks the cedilla (both below): this is "c" with two accents.
    expect(byKey("c\u0328\u0327", "ç")).toBeLessThan(0);
  });

  test("should end in no space and hold no control character or surrogate", () => {
    const key = sortKeyTr("Ab \t\u{1f697}\u0323");
    expect(key).toMatch(/^[!Ā-ᇿ]+$/);
    expect(sortKeyTr("")).toBe("!!");
  });

  test("should place characters it has no table for after the letters, by code point", () => {
    expect(byKey("z", "ø")).toBeLessThan(0);
    expect(byKey("ø", "日")).toBeLessThan(0);
    expect(byKey("日", "\u{1f697}")).toBeLessThan(0);
    // Their case still only breaks ties.
    expect(byKey("ø", "Ø")).toBeLessThan(0);
    expect(byKey("Ø", "øa")).toBeLessThan(0);
    // An unknown accent sorts after the known ones and does not join a Turkish letter.
    expect(byKey("a\u0304", "a\u0323")).toBeLessThan(0);
    expect(byKey("c\u0323", "ç")).toBeLessThan(0);
  });

  test("should order every pair of covered texts as compareTr does", () => {
    const random = createRandom(20261212);
    const encoder = new TextEncoder();
    const compareBytes = (a: string, b: string): number => {
      const left = encoder.encode(a);
      const right = encoder.encode(b);
      for (let i = 0; i < Math.min(left.length, right.length); i++) {
        if (left[i] !== right[i]) return left[i]! < right[i]! ? -1 : 1;
      }
      return Math.sign(left.length - right.length);
    };

    for (let round = 0; round < 20_000; round++) {
      const a = randomText(random, COVERED, 6);
      const b =
        random() < 0.5 ? randomText(random, COVERED, 6) : mutate(random, a);
      const keyA = sortKeyTr(a);
      const keyB = sortKeyTr(b);
      const expected = Math.sign(compareTr(a, b));
      if (
        compareKeys(keyA, keyB) !== expected ||
        compareBytes(keyA, keyB) !== expected
      ) {
        expect.fail(
          `order of ${JSON.stringify(a)} and ${JSON.stringify(b)}: compareTr ${expected}`
        );
      }
    }
  });

  test("should sort a list exactly as compareTr does", () => {
    const random = createRandom(7);
    const names = Array.from({ length: 2_000 }, () =>
      randomText(random, COVERED, 8)
    );
    const viaKey = [...names].sort(byKey).map(sortKeyTr);
    const viaCompare = [...names].sort(compareTr).map(sortKeyTr);
    expect(viaKey).toEqual(viaCompare);
  });

  test("should throw a TypeError for non-string text", () => {
    expect(() => sortKeyTr(undefined as unknown as string)).toThrow(
      new TypeError(
        "sortKeyTr: expected text to be a string, received undefined"
      )
    );
  });
});
