type ParseMoneyOptions = {
  /**
   * `true` (default): the amount keeps its minor units exactly; more than two fraction digits →
   * undefined. `false`: it is rounded half away from zero to the whole unit, whatever the digits.
   */
  fraction?: boolean;
  /** Whether a negative amount is read. Default `true`; `false` turns "-5" into undefined. */
  negative?: boolean;
};

// Spaces of every kind, and the currency signs and codes a person types around an amount.
const SPACES = /\s/g;
const CURRENCY_MARKS = /₺|TL|TRY|USD|EUR|GBP|\$|€|£/gi;

/** Splits digits and separators into the whole and the fraction digits. */
const splitDigits = (value: string): { whole: string; fraction: string } => {
  const lastDot = value.lastIndexOf(".");
  const lastComma = value.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    // Both present: the last one is the decimal separator, "1.250,50" and "1,250.50" alike.
    const decimalIndex = Math.max(lastDot, lastComma);
    return {
      whole: value.slice(0, decimalIndex).replace(/[.,]/g, ""),
      fraction: value.slice(decimalIndex + 1),
    };
  }
  if (lastComma >= 0) {
    const parts = value.split(",");
    // "1,250,000" groups thousands; a single comma is the Turkish decimal separator, "1250,5".
    return parts.length > 2
      ? { whole: parts.join(""), fraction: "" }
      : { whole: parts[0] as string, fraction: parts[1] as string };
  }
  if (lastDot >= 0) {
    const parts = value.split(".");
    const head = parts[0] as string;
    const tail = parts[parts.length - 1] as string;
    // "1.250" and "1.250.000" group thousands; "1250.50" and "0.250" are decimals.
    return parts.length > 2 ||
      (tail.length === 3 && head !== "" && head !== "0")
      ? { whole: parts.join(""), fraction: "" }
      : { whole: head, fraction: tail };
  }
  return { whole: value, fraction: "" };
};

/**
 * Reads an amount a person typed as integer minor units (kuruş, cents): "1.250,50" → 125050,
 * "1,250.50" → 125050, "₺1.250" → 125000, "$ 99" → 9900, "−5" → -500. The decimal separator is
 * the last of "." and "," when both appear; a single "," is decimal, a single "." with three digits
 * after it groups thousands. Anything else, or an amount past the safe integers → undefined.
 */
const parseMoney = (
  text: unknown,
  {
    fraction: keepFraction = true,
    negative: allowNegative = true,
  }: ParseMoneyOptions = {}
): number | undefined => {
  if (typeof text !== "string") return undefined;
  let value = text.replace(SPACES, "").replace(CURRENCY_MARKS, "");
  const isNegative = value.startsWith("-") || value.startsWith("−");
  if (isNegative) value = value.slice(1);
  if (!/^[\d.,]+$/.test(value)) return undefined;
  // Only digits are left in both parts: the last separator ends the whole part.
  const { whole, fraction } = splitDigits(value);
  if (whole === "" && fraction === "") return undefined;
  if (isNegative && !allowNegative) return undefined;

  let minor: bigint;
  if (keepFraction) {
    if (fraction.length > 2) return undefined;
    minor = BigInt(`${whole}${fraction.padEnd(2, "0")}`);
  } else {
    // Half away from zero: the first fraction digit decides.
    const units = BigInt(whole || "0") + (fraction.charAt(0) >= "5" ? 1n : 0n);
    minor = units * 100n;
  }
  const result = Number(isNegative ? -minor : minor);
  return Number.isSafeInteger(result) ? result : undefined;
};

export type { ParseMoneyOptions };
export default parseMoney;
