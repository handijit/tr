import { describe, expect, test } from "vitest";

import * as api from "../lib/index";

const EXPECTED_FUNCTIONS = [
  "addVat",
  "compareTr",
  "foldTurkish",
  "formatDateTr",
  "formatIban",
  "formatLira",
  "formatMoney",
  "formatPhone",
  "formatPhoneInput",
  "isIban",
  "isImei",
  "isLicensePlate",
  "isMobilePhone",
  "isPhone",
  "isTckn",
  "isVkn",
  "liraInWords",
  "normalizeImei",
  "normalizePhone",
  "normalizePhoneText",
  "parseDateTr",
  "parseLira",
  "parseMoney",
  "provinceByPlate",
  "removeVat",
  "slugify",
  "sortKeyTr",
  "toLowerTr",
  "toTitleTr",
  "toUpperTr",
  "vatOf",
  "whatsappNumber",
] as const;

describe("public entry point", () => {
  test("should expose every documented function", () => {
    for (const name of EXPECTED_FUNCTIONS) {
      expect(typeof api[name]).toBe("function");
    }
  });

  test("should expose exactly the documented surface", () => {
    expect(Object.keys(api).sort()).toEqual(
      [...EXPECTED_FUNCTIONS, "PROVINCES"].sort()
    );
  });

  test("should work through the barrel", () => {
    expect(api.slugify("Ön Fren Balatası")).toBe("on-fren-balatasi");
    expect(api.formatLira(api.addVat(api.parseLira("1.000") ?? 0, 20))).toBe(
      "₺1.200,00"
    );
    expect(api.provinceByPlate("34")).toBe(api.PROVINCES[33]);
    expect(api.isLicensePlate("34 ABC 123")).toBe(true);
    expect(api.normalizeImei("35-209900-176148-1")).toBe("352099001761481");
    expect(api.toTitleTr("İZMİR'DE")).toBe("İzmir'de");
    expect(api.sortKeyTr("Çivi") > api.sortKeyTr("Cetvel")).toBe(true);
  });
});
