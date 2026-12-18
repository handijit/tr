// The shared rules of the phone text a person types and a record keeps: a Turkish national number
// (10 digits: 2xx to 4xx landline, 5xx mobile, 8xx such as 850), a 444 short number, or a foreign
// number written with "+" and its country code.

const NATIONAL_NUMBER = /^[2-58]\d{9}$/;
const SHORT_NUMBER = /^444\d{4}$/;

/** The digits of a text, every other character dropped. */
const digitsOf = (value: string): string => value.replace(/\D/g, "");

/** Tells whether national digits (no trunk 0, no country code) are a Turkish number or a 444 line. */
const isNationalNumber = (digits: string): boolean =>
  NATIONAL_NUMBER.test(digits) || SHORT_NUMBER.test(digits);

/** Splits digits into groups of the given sizes, as far as the digits go. */
const groupDigits = (digits: string, sizes: readonly number[]): string => {
  const groups: string[] = [];
  let index = 0;
  for (const size of sizes) {
    if (index >= digits.length) break;
    groups.push(digits.slice(index, index + size));
    index += size;
  }
  return groups.join(" ");
};

/** Groups national digits: "5321234567" → "532 123 45 67", "4441234" → "444 12 34". */
const formatNational = (digits: string): string =>
  digits.startsWith("444") && digits.length <= 7
    ? groupDigits(digits, [3, 2, 2])
    : groupDigits(digits.slice(0, 10), [3, 3, 2, 2]);

export { digitsOf, formatNational, isNationalNumber, NATIONAL_NUMBER };
