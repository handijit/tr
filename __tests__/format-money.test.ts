import { describe, expect, test } from "vitest";

import formatMoney from "../lib/modules/format-money";

const MINUS = "−";

describe("formatMoney", () => {
  test.each([
    [0, "₺0,00"],
    [5, "₺0,05"],
    [125050, "₺1.250,50"],
    [123456789, "₺1.234.567,89"],
    [-125050, `${MINUS}₺1.250,50`],
    [-5, `${MINUS}₺0,05`],
  ])("should write %j as %j", (minor, expected) => {
    expect(formatMoney(minor)).toBe(expected);
  });

  test.each([
    [125049, "₺1.250"],
    [125050, "₺1.251"],
    [-125050, `${MINUS}₺1.251`],
    [-125049, `${MINUS}₺1.250`],
    [-49, "₺0"],
    [-50, `${MINUS}₺1`],
    [0, "₺0"],
    [100_000_000_00, "₺100.000.000"],
  ])("should round %j to the whole unit as %j", (minor, expected) => {
    expect(formatMoney(minor, { fraction: false })).toBe(expected);
  });

  test.each([
    [125000, "₺1.250"],
    [14990, "₺149,90"],
    [-14990, `${MINUS}₺149,90`],
    [0, "₺0"],
  ])("should write %j with fraction auto as %j", (minor, expected) => {
    expect(formatMoney(minor, { fraction: "auto" })).toBe(expected);
  });

  test.each([
    ["TRY", "₺1.250"],
    ["USD", "$1.250"],
    ["EUR", "€1.250"],
    ["GBP", "£1.250"],
  ] as const)("should write the %s sign", (currency, expected) => {
    expect(formatMoney(125000, { currency, fraction: false })).toBe(expected);
  });

  test("should put a plus before a positive amount with sign always", () => {
    expect(formatMoney(125000, { sign: "always", fraction: false })).toBe(
      "+₺1.250"
    );
    expect(formatMoney(-125000, { sign: "always", fraction: false })).toBe(
      `${MINUS}₺1.250`
    );
    expect(formatMoney(49, { sign: "always", fraction: false })).toBe("₺0");
    expect(formatMoney(0, { sign: "always" })).toBe("₺0,00");
  });

  test("should leave the sign out with symbol false", () => {
    expect(
      formatMoney(-125000, { currency: "USD", symbol: false, fraction: false })
    ).toBe(`${MINUS}1.250`);
    expect(formatMoney(125000, { symbol: true })).toBe("₺1.250,00");
  });

  test.each([
    [
      { currency: "JPY" },
      'currency to be "TRY", "USD", "EUR" or "GBP", received "JPY"',
    ],
    [
      { currency: "toString" },
      'currency to be "TRY", "USD", "EUR" or "GBP", received "toString"',
    ],
    [
      { fraction: "yes" },
      'fraction to be true, false or "auto", received "yes"',
    ],
    [{ fraction: null }, 'fraction to be true, false or "auto", received null'],
    [
      { sign: "positive" },
      'sign to be "negative" or "always", received "positive"',
    ],
    [{ sign: 1 }, 'sign to be "negative" or "always", received number'],
  ])("should throw a RangeError for %j", (options, tail) => {
    expect(() => formatMoney(100, options as never)).toThrow(
      new RangeError(`formatMoney: expected ${tail}`)
    );
  });

  test("should read a bigint amount", () => {
    expect(formatMoney(123456789012345678901n)).toBe(
      "₺1.234.567.890.123.456.789,01"
    );
  });

  test("should refuse an amount that is not whole minor units", () => {
    expect(() => formatMoney(1.5)).toThrow(RangeError);
    expect(() => formatMoney("100" as never)).toThrow(TypeError);
  });
});
