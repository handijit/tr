// Spaces and hyphens group an IMEI on boxes and in settings screens ("35-209900-176148-1").
const SEPARATORS = /[\s-]+/g;
// The 8-digit type allocation code, the 6-digit serial and the check digit.
const IMEI_PATTERN = /^\d{15}$/;

/**
 * The 15 digits of an IMEI whose check digit is right, or undefined. Luhn (ISO/IEC 7812-1, as
 * 3GPP TS 23.003 annex B uses it): from the right, every second digit before the check digit is
 * doubled (a product above 9 loses 9) and the sum of all 15 is a multiple of 10.
 */
const imeiDigits = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const digits = value.trim().replace(SEPARATORS, "");
  if (!IMEI_PATTERN.test(digits)) return undefined;
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    // Index 14 is the check digit; 13, 11, …, 1 are doubled.
    const digit = digits.charCodeAt(i) - 48;
    const doubled = i % 2 === 1 ? digit * 2 : digit;
    sum += doubled > 9 ? doubled - 9 : doubled;
  }
  return sum % 10 === 0 ? digits : undefined;
};

export default imeiDigits;
