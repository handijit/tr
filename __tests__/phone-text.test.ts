import { describe, expect, test } from "vitest";

import formatPhoneInput from "../lib/modules/format-phone-input";
import isPhone from "../lib/modules/is-phone";
import normalizePhoneText from "../lib/modules/normalize-phone-text";
import whatsappNumber from "../lib/modules/whatsapp-number";

describe("formatPhoneInput", () => {
  test.each([
    ["", ""],
    ["0", "0"],
    ["05", "05"],
    ["0532", "0532"],
    ["05321", "0532 1"],
    ["05321234567", "0532 123 45 67"],
    ["0532123456789", "0532 123 45 67"],
    ["5321234567", "532 123 45 67"],
    ["  0532-123-45-67", "0532 123 45 67"],
    ["+", "+"],
    ["+9", "+9"],
    ["+90", "+90"],
    ["+905321234567", "+90 532 123 45 67"],
    ["905321234567", "+90 532 123 45 67"],
    ["9053", "905 3"],
    ["4441234", "444 12 34"],
    ["444123", "444 12 3"],
    ["04441234", "0444 12 34"],
    ["+90 444 1234", "+90 444 12 34"],
    ["4441234567", "444 123 45 67"],
    ["+44 20  7946-0958", "+44 20 79460958"],
    ["+1 (555) 010 9999", "+1 555 010 9999"],
  ])("should mask %j as %j", (value, expected) => {
    expect(formatPhoneInput(value)).toBe(expected);
  });

  test.each([null, undefined, 5321234567])(
    "should return an empty text for %j",
    (value) => {
      expect(formatPhoneInput(value)).toBe("");
    }
  );
});

describe("isPhone", () => {
  test.each([
    "0532 123 45 67",
    "05321234567",
    "5321234567",
    "(0212) 123 45 67",
    "0850 123 45 67",
    "+90 532 123 45 67",
    "905321234567",
    "444 12 34",
    "0444 1234",
    "+90 444 12 34",
    "+44 20 7946 0958",
    "+1 555 0100",
    "+123456789012345",
  ])("should accept %j", (value) => {
    expect(isPhone(value)).toBe(true);
  });

  test.each([
    "",
    "   ",
    "0632 123 45 67",
    "0532 123 45 6",
    "0532 123 45 678",
    "1234567890",
    "444 12 3",
    "+1 555 010",
    "+1234567890123456",
    "+90 632 123 45 67",
    "90532123456",
    "0532 123 45 67 dahili 2",
    "+44 20 7946 0958 x",
    null,
    5321234567,
  ])("should reject %j", (value) => {
    expect(isPhone(value)).toBe(false);
  });
});

describe("normalizePhoneText", () => {
  test.each([
    ["5321234567", "0532 123 45 67"],
    ["05321234567", "0532 123 45 67"],
    [" 0532 123 45 67 ", "0532 123 45 67"],
    ["(0212) 123-45-67", "0212 123 45 67"],
    ["+905321234567", "+90 532 123 45 67"],
    ["905321234567", "+90 532 123 45 67"],
    ["4441234", "444 12 34"],
    ["+44 20 7946 0958 ", "+44 20 7946 0958"],
  ])("should keep %j as %j", (value, expected) => {
    expect(normalizePhoneText(value)).toBe(expected);
  });

  test.each(["0632 123 45 67", "", "abc", null])(
    "should return undefined for %j",
    (value) => {
      expect(normalizePhoneText(value)).toBeUndefined();
    }
  );
});

describe("whatsappNumber", () => {
  test.each([
    ["0552 579 93 21", "905525799321"],
    ["5525799321", "905525799321"],
    ["+90 552 579 93 21", "905525799321"],
    ["0090 552 579 93 21", "905525799321"],
    ["0212 123 45 67", "902121234567"],
    ["+44 20 7946 0958", "442079460958"],
    ["+123456789012345", "123456789012345"],
  ])("should turn %j into %j", (value, expected) => {
    expect(whatsappNumber(value)).toBe(expected);
  });

  test.each([
    "",
    "2121234567",
    "444 12 34",
    "+1234567890123456",
    "+1 555 0100",
    null,
    905525799321,
  ])("should return undefined for %j", (value) => {
    expect(whatsappNumber(value)).toBeUndefined();
  });
});
