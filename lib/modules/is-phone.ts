import { digitsOf, isNationalNumber } from "../helpers/phone-text.helper";

// Digits, spaces, brackets, dots and dashes, with an optional leading "+".
const PHONE_TEXT = /^\+?[\d\s().-]+$/;

/**
 * Checks for a phone number a record may keep: a Turkish number in any usual form ("0532 123 45
 * 67", "5321234567", "+90 532 …", "905321234567"), a 444 short number ("444 12 34") or a foreign
 * number with "+" and 8 to 15 digits ("+44 20 7946 0958").
 */
const isPhone = (value: unknown): boolean => {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!PHONE_TEXT.test(trimmed)) return false;
  const digits = digitsOf(trimmed);
  if (trimmed.startsWith("+")) {
    return digits.startsWith("90")
      ? isNationalNumber(digits.slice(2))
      : digits.length >= 8 && digits.length <= 15;
  }
  if (digits.startsWith("0")) return isNationalNumber(digits.slice(1));
  if (digits.startsWith("90") && digits.length === 12) {
    return isNationalNumber(digits.slice(2));
  }
  return isNationalNumber(digits);
};

export default isPhone;
