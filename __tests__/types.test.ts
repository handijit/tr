import { describe, expect, expectTypeOf, test } from "vitest";

import type {
  FormatLiraOptions,
  FormatMoneyOptions,
  Kurus,
  MoneyCurrency,
  ParseMoneyOptions,
  Province,
  SlugifyOptions,
  VatOfOptions,
} from "../lib/index";
import {
  addVat,
  compareTr,
  formatLira,
  formatMoney,
  formatPhoneInput,
  isImei,
  isLicensePlate,
  isPhone,
  isTckn,
  normalizeImei,
  normalizePhone,
  normalizePhoneText,
  parseDateTr,
  parseLira,
  parseMoney,
  provinceByPlate,
  PROVINCES,
  removeVat,
  slugify,
  sortKeyTr,
  toTitleTr,
  vatOf,
  whatsappNumber,
} from "../lib/index";

describe("type surface", () => {
  test("VAT helpers should return the numeric type they were given", () => {
    expectTypeOf(addVat(100, 20)).toEqualTypeOf<number>();
    expectTypeOf(addVat(100n, 20)).toEqualTypeOf<bigint>();
    expectTypeOf(removeVat(120n, 20)).toEqualTypeOf<bigint>();
    expectTypeOf(vatOf(120, 20, { from: "gross" })).toEqualTypeOf<number>();
    expectTypeOf(vatOf(120n, 20)).toEqualTypeOf<bigint>();
  });

  test("parsers should admit failure in their return type", () => {
    expectTypeOf(parseLira).parameter(0).toEqualTypeOf<unknown>();
    expectTypeOf(parseLira("1")).toEqualTypeOf<number | undefined>();
    expectTypeOf(normalizePhone("1")).toEqualTypeOf<string | undefined>();
    expectTypeOf(parseDateTr("1")).toEqualTypeOf<Date | undefined>();
    expectTypeOf(provinceByPlate(34)).toEqualTypeOf<Province | undefined>();
  });

  test("validators should return a plain boolean, not a type predicate", () => {
    // A predicate would wrongly narrow an invalid string to `never` in the false branch.
    expectTypeOf(isTckn).returns.toEqualTypeOf<boolean>();
    expectTypeOf(isLicensePlate).toEqualTypeOf<(value: unknown) => boolean>();
  });

  test("exported option and data types should keep their shape", () => {
    expectTypeOf<Kurus>().toEqualTypeOf<number | bigint>();
    expectTypeOf<Province>().toEqualTypeOf<{
      readonly plate: number;
      readonly name: string;
    }>();
    expectTypeOf<SlugifyOptions>().toEqualTypeOf<{ maxLength?: number }>();
    expectTypeOf<FormatLiraOptions>().toEqualTypeOf<{
      symbol?: boolean;
      fraction?: boolean;
    }>();
    expectTypeOf<VatOfOptions>().toEqualTypeOf<{ from?: "net" | "gross" }>();
    expectTypeOf(PROVINCES).toEqualTypeOf<readonly Province[]>();
    expectTypeOf(formatLira).parameter(0).toEqualTypeOf<Kurus>();
    expectTypeOf(compareTr).toEqualTypeOf<(a: string, b: string) => number>();
    expectTypeOf(sortKeyTr).toEqualTypeOf<(text: string) => string>();
    expectTypeOf(toTitleTr).toEqualTypeOf<(text: string) => string>();
  });

  test("money and phone text helpers (1.2.0) should keep their signatures", () => {
    expectTypeOf(formatMoney).toEqualTypeOf<
      (minor: Kurus, options?: FormatMoneyOptions) => string
    >();
    expectTypeOf(parseMoney).toEqualTypeOf<
      (text: unknown, options?: ParseMoneyOptions) => number | undefined
    >();
    expectTypeOf<MoneyCurrency>().toEqualTypeOf<
      "TRY" | "USD" | "EUR" | "GBP"
    >();
    expectTypeOf<FormatMoneyOptions>().toEqualTypeOf<{
      currency?: MoneyCurrency;
      fraction?: boolean | "auto";
      sign?: "negative" | "always";
      symbol?: boolean;
    }>();
    expectTypeOf<ParseMoneyOptions>().toEqualTypeOf<{
      fraction?: boolean;
      negative?: boolean;
    }>();
    expectTypeOf(formatPhoneInput).toEqualTypeOf<(value: unknown) => string>();
    expectTypeOf(isPhone).toEqualTypeOf<(value: unknown) => boolean>();
    expectTypeOf(normalizePhoneText).toEqualTypeOf<
      (value: unknown) => string | undefined
    >();
    expectTypeOf(whatsappNumber).toEqualTypeOf<
      (value: unknown) => string | undefined
    >();
    expect(() =>
      // @ts-expect-error a currency without a known sign is refused
      formatMoney(100, { currency: "JPY" })
    ).toThrow(RangeError);
  });

  test("IMEI helpers (1.3.0) should keep their signatures", () => {
    expectTypeOf(isImei).toEqualTypeOf<(value: unknown) => boolean>();
    expectTypeOf(normalizeImei).toEqualTypeOf<
      (value: unknown) => string | undefined
    >();
  });

  test("text helpers should refuse non-string input", () => {
    // @ts-expect-error text must be a string
    expect(() => slugify(42)).toThrow(TypeError);
    // @ts-expect-error text must be a string
    expect(() => sortKeyTr(42)).toThrow(TypeError);
    // @ts-expect-error text must be a string
    expect(() => toTitleTr(["a"])).toThrow(TypeError);
  });

  test("vatOf should refuse an unknown base", () => {
    // @ts-expect-error from is "net" or "gross"
    expect(vatOf(100, 20, { from: "tax" })).toBe(20);
  });

  test("PROVINCES should be read-only", () => {
    expect(() => {
      // @ts-expect-error entries are readonly
      PROVINCES[0]!.name = "Seyhan";
    }).toThrow(TypeError);
  });
});
