import { describeType } from "../helpers/assert.helper";
import { divRound, toKurus } from "../helpers/kurus.helper";
import type { Kurus } from "../types";

/** The currencies `formatMoney` and `parseMoney` know, each with 100 minor units. */
type MoneyCurrency = "TRY" | "USD" | "EUR" | "GBP";

type FormatMoneyOptions = {
  /** The currency of the amount. Default "TRY". */
  currency?: MoneyCurrency;
  /**
   * The two minor-unit digits: `true` (default) always, `false` never (the amount is rounded half
   * away from zero to the whole unit), `"auto"` only when the amount is not whole.
   */
  fraction?: boolean | "auto";
  /** "negative" (default): a sign only before a negative amount; "always": "+" before a positive one too. */
  sign?: "negative" | "always";
  /** Prefix the currency sign. Default `true`; only `false` turns it off. */
  symbol?: boolean;
};

const SYMBOLS: Readonly<Record<MoneyCurrency, string>> = {
  TRY: "₺",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

// U+2212, the typographic minus: as wide as "+", and never broken from the amount.
const MINUS = "−";

/** Inserts a dot every three digits from the right: "1234567" → "1.234.567". */
const groupThousands = (digits: string): string =>
  digits.replace(/\B(?=(\d{3})+$)/g, ".");

/** Echoes a bad option value in an error without dumping a long text. */
const describeOption = (value: unknown): string =>
  typeof value === "string"
    ? JSON.stringify(value.slice(0, 32))
    : describeType(value);

/**
 * Formats an amount in minor units (kuruş, cents) in Turkish notation with the currency sign in
 * front: 125000 → "₺1.250,00", { fraction: false } → "₺1.250", { currency: "USD" } → "$1.250,00".
 * A negative amount takes the typographic minus U+2212: "−₺1.250".
 */
const formatMoney = (
  minor: Kurus,
  {
    currency = "TRY",
    fraction = true,
    sign = "negative",
    symbol,
  }: FormatMoneyOptions = {}
): string => {
  const exact = toKurus(minor, "formatMoney");
  if (!Object.prototype.hasOwnProperty.call(SYMBOLS, currency)) {
    throw new RangeError(
      `formatMoney: expected currency to be "TRY", "USD", "EUR" or "GBP", received ${describeOption(currency)}`
    );
  }
  if (fraction !== true && fraction !== false && fraction !== "auto") {
    throw new RangeError(
      `formatMoney: expected fraction to be true, false or "auto", received ${describeOption(fraction)}`
    );
  }
  if (sign !== "negative" && sign !== "always") {
    throw new RangeError(
      `formatMoney: expected sign to be "negative" or "always", received ${describeOption(sign)}`
    );
  }
  const showFraction =
    fraction === true || (fraction === "auto" && exact % 100n !== 0n);
  // Rounded first, so -49 kuruş shown without kuruş reads "₺0" and not "−₺0".
  const amount = showFraction ? exact : divRound(exact, 100n);
  const absolute = amount < 0n ? -amount : amount;
  const body = showFraction
    ? `${groupThousands((absolute / 100n).toString())},${(absolute % 100n).toString().padStart(2, "0")}`
    : groupThousands(absolute.toString());
  const signText =
    amount < 0n ? MINUS : sign === "always" && amount > 0n ? "+" : "";
  return `${signText}${symbol === false ? "" : SYMBOLS[currency]}${body}`;
};

export type { FormatMoneyOptions, MoneyCurrency };
export default formatMoney;
