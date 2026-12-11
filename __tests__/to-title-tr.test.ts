import { describe, expect, test } from "vitest";

import toTitleTr from "../lib/modules/to-title-tr";

describe("toTitleTr", () => {
  test.each([
    ["ığdır İL özel idaresi", "Iğdır İl Özel İdaresi"],
    ["ANKARA'DA KIŞ", "Ankara'da Kış"],
    ["İZMİR’DE", "İzmir’de"],
    ["iş-yeri (izmir)", "İş-Yeri (İzmir)"],
    ["ahmet ve ayşe", "Ahmet Ve Ayşe"],
    ["KDV dahil", "Kdv Dahil"],
    ["5a blok", "5a Blok"],
    ["  çift  boşluk ", "  Çift  Boşluk "],
    ["", ""],
  ])("should write %j as %j", (text, expected) => {
    expect(toTitleTr(text)).toBe(expected);
  });

  test("should not split a word at a decomposed letter", () => {
    expect(toTitleTr("ülkü")).toBe("Ülkü");
    expect(toTitleTr("İSTANBUL")).toBe("İstanbul");
  });

  test("should capitalize letters outside the Latin script and keep astral characters whole", () => {
    expect(toTitleTr("ΑΘΗΝΑ")).toBe("Αθηνα");
    expect(toTitleTr("\u{1d4b6}bc")).toBe("\u{1d4b6}bc");
    expect(toTitleTr("🚗araba")).toBe("🚗Araba");
  });

  test("should throw a TypeError for non-string text", () => {
    expect(() => toTitleTr(null as unknown as string)).toThrow(
      new TypeError("toTitleTr: expected text to be a string, received null")
    );
  });
});
