import { describe, expect, test } from "vitest";

import isImei from "../lib/modules/is-imei";
import normalizeImei from "../lib/modules/normalize-imei";

describe("isImei", () => {
  test.each([
    "490154203237518",
    "352099001761481",
    "356938035643809",
    "012345678901237",
    "35-209900-176148-1",
    "35 209900 176148 1",
    " 352099001761481 ",
    "3520 9900 1761 481",
  ])("should accept %j", (value) => {
    expect(isImei(value)).toBe(true);
  });

  test.each([
    ["490154203237519", "wrong check digit"],
    ["352099001761480", "wrong check digit"],
    ["35209900176148", "fourteen digits"],
    ["3520990017614811", "sixteen digits (IMEISV)"],
    ["35209900176148A", "a letter"],
    ["35.209900.176148.1", "dots"],
    ["35_209900_176148_1", "underscores"],
    ["", "empty"],
    ["   ", "spaces only"],
  ])("should reject %j (%s)", (value) => {
    expect(isImei(value)).toBe(false);
  });

  test.each([352099001761481, null, undefined, {}, ["352099001761481"]])(
    "should return false for non-string %j",
    (value) => {
      expect(isImei(value)).toBe(false);
    }
  );

  test("should check every single-digit change", () => {
    // Luhn catches every single-digit error: no other digit in any place keeps it valid.
    const imei = "352099001761481";
    for (let place = 0; place < 15; place++)
      for (let digit = 0; digit < 10; digit++) {
        const changed =
          imei.slice(0, place) + String(digit) + imei.slice(place + 1);
        expect(isImei(changed)).toBe(changed === imei);
      }
  });
});

describe("normalizeImei", () => {
  test.each([
    ["35-209900-176148-1", "352099001761481"],
    ["35 209900 176148 1", "352099001761481"],
    [" 490154203237518\n", "490154203237518"],
    ["012345678901237", "012345678901237"],
  ])("should give the bare digits of %j", (value, expected) => {
    expect(normalizeImei(value)).toBe(expected);
  });

  test.each(["352099001761480", "3520990017614", "", 352099001761481, null])(
    "should return undefined for %j",
    (value) => {
      expect(normalizeImei(value)).toBeUndefined();
    }
  );
});
