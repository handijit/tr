import { digitsOf, formatNational } from "../helpers/phone-text.helper";

/**
 * Masks a phone number while it is typed: "05321234567" → "0532 123 45 67", "+905321234567" →
 * "+90 532 123 45 67", "4441234" → "444 12 34". A foreign number ("+44 …") keeps its digits and
 * single spaces as typed. Digits past a full number are dropped. A value that is not a string → "".
 */
const formatPhoneInput = (value: unknown): string => {
  if (typeof value !== "string") return "";
  const trimmed = value.trimStart();
  const digits = digitsOf(trimmed);
  if (trimmed.startsWith("+")) {
    if (digits.startsWith("90")) {
      return `+90 ${formatNational(digits.slice(2))}`.trimEnd();
    }
    return `+${trimmed
      .slice(1)
      .replace(/[^\d\s]/g, "")
      .replace(/\s+/g, " ")}`;
  }
  if (digits.startsWith("0")) return `0${formatNational(digits.slice(1))}`;
  if (digits.startsWith("90") && digits.length > 10) {
    return `+90 ${formatNational(digits.slice(2))}`.trimEnd();
  }
  return formatNational(digits);
};

export default formatPhoneInput;
