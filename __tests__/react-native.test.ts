import { existsSync, readFileSync } from "node:fs";
import { posix } from "node:path";

import { afterEach, describe, expect, test, vi } from "vitest";

import * as tr from "../lib/index";

// The React Native (Hermes) environment table of REACT_NATIVE_APP.md section 19: what the
// entries an app may import must not reach. Read from the source, following its relative imports.
const LIB = new URL("../lib/", import.meta.url);

/** A source file without its comments, so a remark about `window` is not a use of it. */
const codeOf = (file: string): string =>
  readFileSync(new URL(file, LIB), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

/** Every source file an entry loads, through its relative imports. */
const reachableFrom = (entry: string): string[] => {
  const seen = new Set<string>();
  const visit = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, specifier] of codeOf(file).matchAll(
      /from\s+"(\.{1,2}\/[^"]+)"/g
    )) {
      const target = posix.normalize(
        posix.join(posix.dirname(file), specifier as string)
      );
      visit(
        existsSync(new URL(`${target}.ts`, LIB))
          ? `${target}.ts`
          : `${target}/index.ts`
      );
    }
  };
  visit(entry);
  return [...seen].sort();
};

/** What Hermes and React Native do not have (section 19), as patterns over the code. */
const FORBIDDEN: [string, RegExp][] = [
  [
    "the DOM",
    /\b(window|document|navigator|localStorage|sessionStorage|HTMLElement)\b/,
  ],
  [
    "Node",
    /\b(process|Buffer|require|__dirname|__filename|setImmediate)\b|["']node:/,
  ],
  [
    "Intl.PluralRules and the like",
    /Intl\.(PluralRules|RelativeTimeFormat|ListFormat|Segmenter|DisplayNames)/,
  ],
  ["FormData.entries and URL.createObjectURL", /\bFormData\b|createObjectURL/],
  [
    "locale-dependent built-ins",
    /\.(toLocaleString|toLocaleDateString|toLocaleTimeString|localeCompare)\(/,
  ],
];

/** The one Intl member the package uses, in compareTr only; Hermes has it on iOS and Android. */
const ALLOWED_INTL: Record<string, string[]> = {
  "modules/compare-tr.ts": ["Collator"],
};

describe("React Native (Hermes) support", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("the entry should reach nothing Hermes lacks", () => {
    const files = reachableFrom("index.ts");
    expect(files).toContain("modules/compare-tr.ts");
    for (const file of files) {
      const code = codeOf(file);
      for (const [what, pattern] of FORBIDDEN) {
        expect(pattern.test(code), `${file} uses ${what}`).toBe(false);
      }
      for (const [, member] of code.matchAll(/\bIntl\.(\w+)/g)) {
        expect(
          ALLOWED_INTL[file] ?? [],
          `${file} uses Intl.${member}`
        ).toContain(member);
      }
    }
  });

  test("every function but compareTr should run without Intl at all", () => {
    vi.stubGlobal("Intl", undefined);
    expect(tr.slugify("Çiğdem Işık")).toBe("cigdem-isik");
    expect(tr.foldTurkish("Işık")).toBe("isik");
    expect(tr.toLowerTr("İSTANBUL")).toBe("istanbul");
    expect(tr.toUpperTr("istanbul")).toBe("İSTANBUL");
    expect(tr.toTitleTr("izmir ılıca")).toBe("İzmir Ilıca");
    expect([tr.sortKeyTr("ç"), tr.sortKeyTr("d")].sort()[0]).toBe(
      tr.sortKeyTr("ç")
    );
    expect(tr.parseLira("1.234,50")).toBe(123450);
    expect(tr.formatLira(123450)).toContain("1.234,50");
    expect(tr.formatMoney(123450, { currency: "EUR" })).toBe("€1.234,50");
    expect(tr.parseMoney("1,234.50")).toBe(123450);
    expect(tr.normalizePhoneText("4441234")).toBe("444 12 34");
    expect(tr.liraInWords(100)).toContain("bir");
    expect(tr.formatDateTr(Date.UTC(2026, 11, 14, 21, 30))).toBe("15.12.2026");
    expect(tr.parseDateTr("15.12.2026")).toBeInstanceOf(Date);
    expect(tr.isTckn("10000000146")).toBe(true);
    expect(tr.provinceByPlate(21)?.name).toBe("Diyarbakır");
    expect(() => tr.compareTr("a", "b")).toThrow();
  });
});
