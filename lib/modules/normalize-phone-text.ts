import { digitsOf, NATIONAL_NUMBER } from "../helpers/phone-text.helper";
import formatPhoneInput from "./format-phone-input";
import isPhone from "./is-phone";

/**
 * The text a record keeps for a phone number `isPhone` accepts: the national number with its
 * trunk 0, "5321234567" → "0532 123 45 67"; "+90 532 123 45 67" as written with "+90"; a 444
 * number "444 12 34"; a foreign number with its digits and single spaces. Invalid → undefined.
 */
const normalizePhoneText = (value: unknown): string | undefined => {
  if (!isPhone(value)) return undefined;
  const text = (value as string).trim();
  const digits = digitsOf(text);
  if (!text.startsWith("+") && NATIONAL_NUMBER.test(digits)) {
    return formatPhoneInput(`0${digits}`);
  }
  return formatPhoneInput(text).trim();
};

export default normalizePhoneText;
