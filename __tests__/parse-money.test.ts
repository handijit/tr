import { describe, expect, test } from "vitest";

import parseMoney from "../lib/modules/parse-money";

describe("parseMoney", () => {
  test.each([
    ["1.250,50", 125050],
    ["1,250.50", 125050],
    ["1250,5", 125050],
    ["1250.50", 125050],
    ["1.250", 125000],
    ["1.250.000", 125000000],
    ["1,250,000", 125000000],
    [".5", 50],
    ["5,", 500],
    ["₺1.250", 125000],
    ["1.250 TL", 125000],
    ["1.250 try", 125000],
    ["$ 99", 9900],
    ["€99,90", 9990],
    ["£ 1", 100],
    ["USD 1,250.50", 125050],
    ["1 250", 125000],
    ["1 250,50", 125050],
    ["-5", -500],
    ["−5", -500],
    ["-₺5", -500],
    ["₺-5", -500],
    ["-0", 0],
    ["0", 0],
    ["1.2.3,4", 12340],
  ])("should read %j as %d", (text, expected) => {
    expect(parseMoney(text)).toBe(expected);
  });

  test.each([
    ["1,255", 100],
    ["1.25", 100],
    ["1,5", 200],
    ["1,49", 100],
    ["1,2345", 100],
    ["-1,5", -200],
    ["-1,4", -100],
    ["0,5", 100],
    [",4", 0],
    ["0.250", 0],
    ["1.250,50", 125100],
  ])("should round %j to the whole unit as %d", (text, expected) => {
    expect(parseMoney(text, { fraction: false })).toBe(expected);
  });

  test.each([
    "",
    "   ",
    "₺",
    ".",
    ",",
    "-",
    "abc",
    "1,2345",
    "0.250",
    "12a",
    "1e3",
    "--5",
    "+5",
    "99999999999999999",
  ])("should return undefined for %j", (text) => {
    expect(parseMoney(text)).toBeUndefined();
  });

  test("should refuse a negative amount with negative false", () => {
    expect(parseMoney("-5", { negative: false })).toBeUndefined();
    expect(parseMoney("-0", { negative: false })).toBeUndefined();
    expect(parseMoney("5", { negative: false })).toBe(500);
  });

  test.each([null, undefined, 5, {}])(
    "should return undefined for the non-text %j",
    (text) => {
      expect(parseMoney(text)).toBeUndefined();
    }
  );
});
