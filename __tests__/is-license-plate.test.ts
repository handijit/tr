import { describe, expect, test } from "vitest";

import isLicensePlate from "../lib/modules/is-license-plate";
import provinceByPlate from "../lib/modules/province-by-plate";

const LETTERS = "ABCDEFGHIJKLMNOPRSTUVYZ";

describe("isLicensePlate", () => {
  test.each([
    ["06 A 1234", "one letter, four digits"],
    ["06 A 12345", "one letter, five digits"],
    ["35 AB 123", "two letters, three digits"],
    ["35 AB 1234", "two letters, four digits"],
    ["01 ABC 12", "three letters, two digits"],
    ["34 ABC 123", "three letters, three digits"],
    ["34abc123", "no spaces, lower case"],
    [" 81 Z 0001 ", "surrounding spaces, leading zeros"],
    ["34\tAB 1234", "any whitespace between the parts"],
  ])("should accept %j (%s)", (value) => {
    expect(isLicensePlate(value)).toBe(true);
  });

  test.each([
    ["00 ABC 123", "province 00"],
    ["82 ABC 123", "province 82"],
    ["3 ABC 123", "one-digit province"],
    ["34 QWX 123", "Q, W and X"],
    ["34 ÇŞ 123", "Turkish letters"],
    ["34 İ 1234", "dotted capital I"],
    ["34 ı 1234", "dotless small i"],
    ["34-ABC-123", "dashes"],
    ["34 A 123", "one letter, three digits"],
    ["34 A 123456", "one letter, six digits"],
    ["34 AB 12", "two letters, two digits"],
    ["34 AB 12345", "two letters, five digits"],
    ["34 ABC 1", "three letters, one digit"],
    ["34 ABC 1234", "three letters, four digits"],
    ["34 ABCD 12", "four letters"],
    ["34 123", "no letters"],
    ["", "empty"],
  ])("should reject %j (%s)", (value) => {
    expect(isLicensePlate(value)).toBe(false);
  });

  test.each([34, null, undefined, {}, ["34 ABC 123"]])(
    "should return false for non-string %j",
    (value) => {
      expect(isLicensePlate(value)).toBe(false);
    }
  );

  test("should return false for a bigint", () => {
    expect(isLicensePlate(34n)).toBe(false);
  });

  test("should accept a plate exactly when provinceByPlate knows its code", () => {
    for (let code = 0; code <= 99; code++) {
      const prefix = String(code).padStart(2, "0");
      const known = provinceByPlate(prefix) !== undefined;
      for (const letter of LETTERS) {
        const plate = `${prefix} ${letter}${letter} 123`;
        expect(isLicensePlate(plate)).toBe(known);
        if (known) {
          expect(provinceByPlate(plate.trim().slice(0, 2))?.plate).toBe(code);
        }
      }
    }
  });

  test("should allow exactly the 23 plate letters", () => {
    for (let code = 0x41; code <= 0x5a; code++) {
      const letter = String.fromCharCode(code);
      expect(isLicensePlate(`34 ${letter} 1234`)).toBe(
        LETTERS.includes(letter)
      );
      expect(isLicensePlate(`34 ${letter.toLowerCase()} 1234`)).toBe(
        LETTERS.includes(letter)
      );
    }
  });
});
