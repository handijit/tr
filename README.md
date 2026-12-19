# @handijitcom/tr

<p align="center">
  <a href="https://www.npmjs.com/package/@handijitcom/tr"><img alt="npm version" src="https://img.shields.io/npm/v/@handijitcom/tr.svg" /></a>
  <a href="https://www.npmjs.com/package/@handijitcom/tr"><img alt="npm downloads" src="https://img.shields.io/npm/dy/@handijitcom/tr" /></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-blue" /></a>
</p>

Dependency-free helpers for software built for Türkiye: Turkish-aware slugs,
search folding, casing, sorting and database sort keys; lira amounts kept in
integer kuruş (parse, format, spell out, VAT); TCKN, VKN, IBAN, phone, licence
plate and IMEI validation; `dd.MM.yyyy` dates; and the 81 provinces with their
plate codes.

- **32 functions + 1 data table, 0 runtime dependencies.**
- **5.81 kB gzip** for the whole minified browser bundle; tree-shakeable
  (`"sideEffects": false`).
- **No floats in money.** Amounts are integer kuruş; arithmetic runs on
  `bigint`, and every function accepts a `bigint` for amounts beyond
  `Number.MAX_SAFE_INTEGER`.
- **Locale-independent.** `I → ı` and `İ → i` are handled by the package, not by
  the runtime's default locale.
- **ESM, CommonJS and a `<script>` build** (global `handijitTr`), each with its
  own type declarations.
- **580 tests, 100% coverage** of statements, branches, functions and lines,
  enforced in CI.

---

## Table of contents

- [Requirements](#requirements)
- [Environments](#environments)
- [Installation](#installation)
- [Quick start](#quick-start)
- [When to use it](#when-to-use-it)
- [API reference](#api-reference)
  - [Text](#text) — `slugify`, `foldTurkish`, `toLowerTr`, `toUpperTr`, `toTitleTr`, `compareTr`, `sortKeyTr`
  - [Money](#money) — `parseLira`, `formatLira`, `parseMoney`, `formatMoney`, `liraInWords`
  - [VAT](#vat) — `addVat`, `removeVat`, `vatOf`
  - [Validation](#validation) — `isTckn`, `isVkn`, `isIban`, `formatIban`, `normalizePhone`, `isMobilePhone`, `formatPhone`, `isPhone`, `normalizePhoneText`, `formatPhoneInput`, `whatsappNumber`, `isLicensePlate`, `isImei`, `normalizeImei`
  - [Dates](#dates) — `formatDateTr`, `parseDateTr`
  - [Provinces](#provinces) — `PROVINCES`, `provinceByPlate`
- [Semantics](#semantics)
- [Performance](#performance)
- [Bundle size](#bundle-size)
- [Contributing](#contributing)
- [Releasing](#releasing)
- [License](#license)

## Requirements

- Node.js 24 or newer, or any ES2022 browser.
- `compareTr` uses `Intl.Collator("tr")`; Node.js ships the Turkish locale data
  by default, as do all evergreen browsers.

## Environments

| Environment                            | Supported   | Notes                                                    |
| -------------------------------------- | ----------- | -------------------------------------------------------- |
| Node.js 24+                            | yes         |                                                          |
| Electron, ES2022 browsers, workers     | yes         |                                                          |
| React Native (Hermes), iOS and Android | yes (1.1.1) | `compareTr` sorts with the device's collator; see below. |

Every function but `compareTr` uses no `Intl` at all: casing, folding, slugs,
`sortKeyTr`, money, VAT, validation, dates (a fixed UTC+03:00 offset) and
provinces are the package's own code. Nothing reaches the DOM, Node,
`Intl.PluralRules`, `RelativeTimeFormat`, `ListFormat` or `Segmenter`. On React
Native (Hermes):

- **`compareTr`** uses `Intl.Collator("tr")`, which Hermes answers with the
  platform's collator (iOS Foundation, Android ICU). Both know the Turkish
  alphabet, but rare characters may order differently between the two. Where the
  order must be the same everywhere (a list the server also sorts, a stored
  column), sort by `sortKeyTr`, which needs no `Intl`.
- `toTitleTr`, the case helpers and `sortKeyTr` use Unicode property escapes
  (`\p{L}`, `\p{M}`), a lookbehind and `String.prototype.normalize`; Hermes V1
  has them.
- As for any helper in an RN app, run the functions the app uses on iOS and
  Android once (the release smoke test).

A test (`__tests__/react-native.test.ts`) walks the entry's imports and fails on
an `Intl` member other than `compareTr`'s `Collator`, a DOM global or Node, and
runs the other functions with `Intl` removed.

## Installation

```bash
npm install @handijitcom/tr
# or
yarn add @handijitcom/tr
# or
pnpm add @handijitcom/tr
```

## Quick start

```ts
import {
  addVat,
  formatLira,
  isTckn,
  normalizePhone,
  parseLira,
  slugify,
} from "@handijitcom/tr";

slugify("Ön Fren Balatası"); // "on-fren-balatasi"  →  /parca/on-fren-balatasi

const net = parseLira("1.234,56"); // 123456 (kuruş) or undefined
if (net !== undefined) formatLira(addVat(net, 20)); // "₺1.481,47"

isTckn("10000000146"); // true
normalizePhone("0 (532) 123 45 67"); // "+905321234567"
```

## When to use it

Use it when a product targets Turkish users and you need the small,
error-prone pieces every such project rewrites: URLs from Turkish titles, a
search that matches "ışık" with "ISIK", prices that never drift by a kuruş,
and form validation for identity, tax and bank numbers.

Not a fit for: currencies other than the lira, other locales, or full
date/time handling (dates with a time, time zones, durations; see
[`@handijitcom/date`](https://github.com/handijit/date)). Districts (ilçe) are
out of scope.

## API reference

Two input policies run through the whole package:

- **Validators, parsers and phone/IBAN formatters accept `unknown` and never
  throw.** Anything they cannot read gives `false` or `undefined`.
- **Text, money and date functions throw on programmer errors**: a non-string
  text is a `TypeError`; a fractional, `NaN`, infinite or unsafe kuruş amount, a
  negative rate or an invalid date is a `RangeError`. Messages name the
  function, e.g. `formatLira: expected a safe integer amount of kuruş, received 1.5`.

### Text

#### `slugify(text, options?)`

```ts
slugify(text: string, options?: SlugifyOptions): string
```

Transliterates Turkish letters (`ç ğ ı İ ö ş ü` and `â î û`; other accents
such as `é` too), lower-cases, turns every run of other characters into a single
`-` and trims dashes at both ends.

| Option      | Type     | Default  | Description                                                                                                                                                                                         |
| ----------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maxLength` | `number` | no limit | Longest slug; a longer one is cut at the last word boundary that fits. A single word longer than the limit is cut hard. `NaN`, non-numbers and values below 1 mean no limit; fractions are floored. |

```ts
slugify("Kâğıt Havlu (12'li)"); // "kagit-havlu-12-li"
slugify("Ön Fren Balatası", { maxLength: 10 }); // "on-fren"
slugify("!!!"); // ""
```

#### `foldTurkish(text)`

```ts
foldTurkish(text: string): string
```

Search normalization: Turkish lower-casing, then ASCII folding, then every
whitespace run collapsed to one space and trimmed. Punctuation is kept.

```ts
foldTurkish("  IŞIK  Çağrı "); // "isik cagri"
foldTurkish("İSTANBUL") === foldTurkish("istanbul"); // true
```

#### `toLowerTr(text)` / `toUpperTr(text)`

```ts
toLowerTr(text: string): string
toUpperTr(text: string): string
```

Case conversion with Turkish rules in any runtime locale.

```ts
toLowerTr("IĞDIR"); // "ığdır"
toLowerTr("İZMİR"); // "izmir"
toUpperTr("izmir"); // "İZMİR"
```

#### `toTitleTr(text)`

```ts
toTitleTr(text: string): string
```

Lower-cases with Turkish rules, then upper-cases the first letter of every
word.

```ts
toTitleTr("ığdır İL özel idaresi"); // "Iğdır İl Özel İdaresi"
toTitleTr("ANKARA'DA KIŞ"); // "Ankara'da Kış"
toTitleTr("iş-yeri (izmir)"); // "İş-Yeri (İzmir)"
```

A word starts at a letter that follows neither a letter, a digit, a combining
mark nor an apostrophe (`'` or `’`): suffixes stay small (`"Ankara'da"`) and so
does a letter after a digit (`"5a"`). There is no list of small words (`"ve"`
becomes `"Ve"`), and capitals are lower-cased first, so `"KDV"` becomes
`"Kdv"`.

#### `compareTr(a, b)`

```ts
compareTr(a: string, b: string): number
```

Turkish alphabetical order through `Intl.Collator("tr")` (`c < ç < d`,
`h < ı < i`). Returns a negative number, zero or a positive number; pass it to
`sort`.

```ts
["Zeynep", "Çiğdem", "Ceren"].sort(compareTr); // ["Ceren", "Çiğdem", "Zeynep"]
```

#### `sortKeyTr(text)`

```ts
sortKeyTr(text: string): string
```

A key whose plain binary order is `compareTr`'s order: `sortKeyTr(a) <
sortKeyTr(b)` exactly when `compareTr(a, b) < 0`, and the keys are equal when
it returns `0`. Keep it in a column next to the text and sort a large list in
the database, over an index, instead of in JavaScript.

```ts
sortKeyTr("Çivi") > sortKeyTr("Cetvel"); // true
sortKeyTr("ılık") < sortKeyTr("iğne"); // true
// INSERT … (name, name_sort) VALUES (?, ?)  with sortKeyTr(name)
// SELECT … ORDER BY name_sort
```

- Compare keys in binary order: SQLite's default, PostgreSQL `COLLATE "C"`,
  MySQL `utf8mb4_bin`. A linguistic collation on the key column reorders it.
  Keys hold only `!` and characters from U+0100 to U+11FF (no control
  character, space or surrogate), so JavaScript's `<`, code point order and
  UTF-8 byte order agree.
- Exact for ASCII (control characters are ignored, as `compareTr` ignores
  them), the Turkish letters, Latin letters with the common accents (acute,
  grave, circumflex, tilde, macron, breve, dot above, diaeresis, ring, double
  acute, caron, cedilla, ogonek; precomposed or decomposed), the no-break space,
  typographic quotes and dashes, and common symbols (`«`, `»`, `§`, `°`, `©`,
  `®`, `±`, `×`, `÷`, `€`, `₺` and more). The tests check this against
  `compareTr` on 20,000 random pairs.
- Any other character (other scripts, `ø`, `ß`, emoji) gets a stable place after
  the letters, by code point; there the order can differ from `compareTr`.
- The key does not depend on the runtime's ICU data. It is about three
  characters per input character and is not for display. A change to it would
  be a major version, since stored keys would have to be rebuilt.

### Money

All amounts are **integer kuruş** (`1 lira = 100 kuruş`), typed `Kurus =
number | bigint`. Numbers must be safe integers; pass a `bigint` for larger
amounts.

#### `parseLira(text)`

```ts
parseLira(text: unknown): number | undefined
```

Reads a Turkish-formatted amount: dots group thousands, a comma starts one or
two kuruş digits. An optional leading `-`, a leading `₺` and a trailing `₺`,
`TL` or `TRY` are accepted.

```ts
parseLira("1.234,56"); // 123456
parseLira("1234,5"); // 123450
parseLira("₺1.234"); // 123400
parseLira("12.5"); // undefined (a dot never starts a fraction)
parseLira("abc"); // undefined
```

Returns `undefined` for non-strings, malformed text and amounts above
`Number.MAX_SAFE_INTEGER` kuruş.

#### `formatLira(kurus, options?)`

```ts
formatLira(kurus: Kurus, options?: FormatLiraOptions): string
```

| Option     | Type      | Default | Description                                                              |
| ---------- | --------- | ------- | ------------------------------------------------------------------------ |
| `symbol`   | `boolean` | `true`  | Prefix `₺`. Only `false` turns it off.                                   |
| `fraction` | `boolean` | `true`  | Show two kuruş digits. `false` rounds half away from zero to whole lira. |

```ts
formatLira(123456); // "₺1.234,56"
formatLira(-5); // "-₺0,05"
formatLira(123456, { symbol: false }); // "1.234,56"
formatLira(123456, { fraction: false }); // "₺1.235"
```

#### `formatMoney(minor, options?)`

```ts
formatMoney(minor: Kurus, options?: FormatMoneyOptions): string
```

(1.2.0) Formats an amount in minor units of the lira, the dollar, the euro or
the pound in Turkish notation, the sign in front. A negative amount takes the
typographic minus `−` (U+2212), unlike `formatLira`'s `-`.

| Option     | Type                               | Default      | Description                                                                                                                    |
| ---------- | ---------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `currency` | `"TRY" \| "USD" \| "EUR" \| "GBP"` | `"TRY"`      | The sign written: `₺`, `$`, `€`, `£`.                                                                                          |
| `fraction` | `boolean \| "auto"`                | `true`       | Two minor digits; `false` rounds half away from zero to the whole unit; `"auto"` shows them only when the amount is not whole. |
| `sign`     | `"negative" \| "always"`           | `"negative"` | `"always"` puts `+` before a positive amount (a change, a balance movement).                                                   |
| `symbol`   | `boolean`                          | `true`       | Prefix the sign. Only `false` turns it off.                                                                                    |

```ts
formatMoney(125050); // "₺1.250,50"
formatMoney(125050, { fraction: false }); // "₺1.251"
formatMoney(-125000, { currency: "USD", fraction: false }); // "−$1.250"
formatMoney(14990, { fraction: "auto" }); // "₺149,90"
formatMoney(125000, { fraction: "auto", sign: "always" }); // "+₺1.250"
```

An unknown option value is a `RangeError`; the amount follows `formatLira`'s
rules (a safe integer or a `bigint`).

#### `parseMoney(text, options?)`

```ts
parseMoney(text: unknown, options?: ParseMoneyOptions): number | undefined
```

(1.2.0) Reads an amount a person typed, more leniently than `parseLira`:
spaces anywhere, the signs and codes `₺`, `TL`, `TRY`, `$`, `USD`, `€`, `EUR`,
`£`, `GBP` anywhere, a leading `-` or `−`, and both notations. When `.` and `,`
both appear the last one is the decimal separator; a lone `,` is decimal
(Turkish); a lone `.` with exactly three digits after it groups thousands
(`"1.250"`), otherwise it is decimal (`"1250.50"`, `"0.250"`); several of the
same separator group thousands.

| Option     | Type      | Default | Description                                                                                                              |
| ---------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `fraction` | `boolean` | `true`  | Keep minor units exactly (over two fraction digits → `undefined`); `false` rounds half away from zero to the whole unit. |
| `negative` | `boolean` | `true`  | `false` turns a negative amount into `undefined`.                                                                        |

```ts
parseMoney("1.250,50"); // 125050
parseMoney("1,250.50"); // 125050
parseMoney("$ 99"); // 9900
parseMoney("1.250,50", { fraction: false }); // 125100
parseMoney("-5", { negative: false }); // undefined
parseMoney("12a"); // undefined
```

Returns `undefined` for non-strings, unreadable text and amounts past
`Number.MAX_SAFE_INTEGER` minor units.

#### `liraInWords(kurus)`

```ts
liraInWords(kurus: Kurus): string
```

Spells an amount out in Turkish, as on cheques and invoices. Words are
separated by spaces; negatives start with `eksi`. Up to 999 kentilyon
(10²¹ − 1) lira; larger amounts throw a `RangeError`.

```ts
liraInWords(123456); // "bin iki yüz otuz dört lira elli altı kuruş"
liraInWords(0); // "sıfır lira"
liraInWords(5); // "beş kuruş"
```

### VAT

```ts
addVat(netKurus: number, ratePercent: number): number      // bigint in → bigint out
removeVat(grossKurus: number, ratePercent: number): number // bigint in → bigint out
vatOf(kurus: number, ratePercent: number, options?: VatOfOptions): number
```

`ratePercent` is the rate in percent (`20`, `10`, `1`, `0.5`) with at most two
decimals; negative, `NaN` or finer rates throw a `RangeError`.

| Option (`vatOf`) | Type               | Default | Description                                                                          |
| ---------------- | ------------------ | ------- | ------------------------------------------------------------------------------------ |
| `from`           | `"net" \| "gross"` | `"net"` | `"net"`: the VAT on top of the amount. `"gross"`: the VAT already inside the amount. |

**Rounding.** Every result is rounded to the kuruş **half away from zero**
(0.5 kuruş → 1, −0.5 → −1), so a refund mirrors its sale.

- `addVat(net) = net + round(net × rate)`
- `removeVat(gross) = round(gross ÷ (1 + rate))`
- `vatOf(gross, rate, { from: "gross" }) = gross − removeVat(gross, rate)`, so
  net + VAT always equals the gross exactly.
- Rounding means `addVat(removeVat(g))` can differ from `g` by a kuruş.

```ts
addVat(10000, 20); // 12000
addVat(999, 20); // 1199  (199.8 → 200)
removeVat(1199, 20); // 999 (999.17 → 999)
vatOf(1199, 20, { from: "gross" }); // 200
```

### Validation

| Function                    | Returns               | Accepts                                                                 |
| --------------------------- | --------------------- | ----------------------------------------------------------------------- |
| `isTckn(value)`             | `boolean`             | 11 digits, first not `0`, both check digits valid.                      |
| `isVkn(value)`              | `boolean`             | 10 digits with a valid check digit.                                     |
| `isIban(value)`             | `boolean`             | `TR` + 24 digits, mod-97 valid. Spaces and lower case allowed.          |
| `formatIban(value)`         | `string \| undefined` | A valid IBAN, grouped by four.                                          |
| `normalizePhone(value)`     | `string \| undefined` | A Turkish number in E.164 form.                                         |
| `isMobilePhone(value)`      | `boolean`             | A normalizable number whose national part starts with `5`.              |
| `formatPhone(value)`        | `string \| undefined` | A normalizable number as `0532 123 45 67`.                              |
| `isPhone(value)`            | `boolean`             | A Turkish number, a `444` short number or a foreign `+` number (1.2.0). |
| `normalizePhoneText(value)` | `string \| undefined` | An `isPhone` number in the text a record keeps (1.2.0).                 |
| `formatPhoneInput(value)`   | `string`              | The mask of a phone field while typing (1.2.0).                         |
| `whatsappNumber(value)`     | `string \| undefined` | The bare number of a `wa.me` link (1.2.0).                              |
| `isLicensePlate(value)`     | `boolean`             | A civil licence plate (below).                                          |
| `isImei(value)`             | `boolean`             | 15 digits, Luhn check digit valid; spaces and hyphens allowed (1.3.0).  |
| `normalizeImei(value)`      | `string \| undefined` | The 15 bare digits of a valid IMEI (1.3.0).                             |

All take `unknown`; non-strings give `false` / `undefined`. TCKN and VKN are
strict: no spaces, strings only (a number would lose leading zeros).

```ts
isTckn("10000000146"); // true
isVkn("1234567890"); // true
isIban("TR33 0006 1005 1978 6457 8413 26"); // true
formatIban("tr330006100519786457841326"); // "TR33 0006 1005 1978 6457 8413 26"
normalizePhone("0532 123 45 67"); // "+905321234567"
formatPhone("+905321234567"); // "0532 123 45 67"
```

`normalizePhone` ignores spaces, dashes, dots and parentheses, then accepts an
optional `+90`, `0090`, `90` or `0` prefix followed by a 10-digit national
number starting with `2`–`5` or `8` (landlines, mobiles, `850` numbers).

`isPhone` (1.2.0) also takes what `normalizePhone` does not: a `444` short
number (`"444 12 34"`) and a foreign number written with `+` and 8 to 15 digits.
The text may hold digits, spaces, brackets, dots and dashes only.
`normalizePhoneText` writes an `isPhone` number as a record keeps it: the
national number with its trunk `0`, a number written with `+90` or `90…` as
`+90 532 123 45 67`, a `444` number as `444 12 34` and a foreign number with
its digits and single spaces. `formatPhoneInput` is the same text while the
number is typed, partial numbers included; a non-string gives `""`.
`whatsappNumber` drops a leading `00`, turns a trunk `0` into `90`, puts `90`
before a bare 10-digit mobile number and keeps 11 to 15 digits.

```ts
isPhone("444 12 34"); // true
isPhone("+44 20 7946 0958"); // true
normalizePhoneText("5321234567"); // "0532 123 45 67"
normalizePhoneText("905321234567"); // "+90 532 123 45 67"
formatPhoneInput("05321"); // "0532 1"
whatsappNumber("0552 579 93 21"); // "905525799321"
```

`isLicensePlate` accepts a province code from `01` to `81`, then one letter
and four or five digits, two letters and three or four digits, or three letters
and two or three digits. Plates use 23 letters: no Ç, Ğ, İ, Ö, Ş, Ü and no Q,
W, X. The value is trimmed, spaces between the parts are optional and letter
case does not matter; any other separator fails. Only the shape is checked:
official, police, diplomatic and temporary plates are `false`.

```ts
isLicensePlate("34 ABC 123"); // true
isLicensePlate("34abc123"); // true
isLicensePlate("06 A 12345"); // true
isLicensePlate("82 ABC 123"); // false
isLicensePlate("34 QWX 123"); // false
isLicensePlate("34-ABC-123"); // false
```

`isImei` (1.3.0) checks a mobile phone's or tablet's IMEI as its box, its
settings screen and `*#06#` show it: 15 digits whose last is the Luhn check
digit of the first 14 (3GPP TS 23.003 annex B). Spaces and hyphens between the
digits are allowed; any other character, 14 digits (no check digit) or 16
(IMEISV) fail. Only the shape and the check digit are verified, not whether the
device is registered with BTK. `normalizeImei` gives the bare digits a record
keeps and looks up.

```ts
isImei("35-209900-176148-1"); // true
isImei("352099001761480"); // false: wrong check digit
normalizeImei("35 209900 176148 1"); // "352099001761481"
```

### Dates

```ts
formatDateTr(date: Date | number): string     // "dd.MM.yyyy"
parseDateTr(text: unknown): Date | undefined
```

Both work in **Türkiye time, a fixed UTC+03:00** (the country's offset all
year since September 2016), so a server in UTC and a browser anywhere print the
same day. `parseDateTr` returns the start of that day in Türkiye.

```ts
formatDateTr(new Date("2026-11-26T21:00:00Z")); // "27.11.2026"
parseDateTr("27.11.2026"); // 2026-11-26T21:00:00.000Z
parseDateTr("7/3/2026"); // 7 March 2026
parseDateTr("31.04.2026"); // undefined
```

`parseDateTr` accepts `d.M.yyyy` or `dd.MM.yyyy` with `.` or `/` (the same
separator twice) and rejects impossible days. `formatDateTr` throws a
`TypeError` for anything but a `Date` or a number and a `RangeError` for an
invalid date or a year outside 0–9999.

Known limit: for instants before September 2016 that fall in a winter
(UTC+02:00) evening between 21:00 and 22:00 UTC, the fixed offset reads the next
day.

A date with its time ("15.12.2026 14:05", "15 Aralık 2026, 14:05"), another
time zone or calendar arithmetic belong to
[`@handijitcom/date`](https://github.com/handijit/date): its `formatDateTime`
reads the instant on the real Europe/Istanbul clock (every past offset
included) and runs on React Native (Hermes). This package keeps the date alone.

### Provinces

```ts
PROVINCES: readonly Province[]  // { plate: number; name: string }, ordered by plate
provinceByPlate(plate: number | string): Province | undefined
```

```ts
PROVINCES.length; // 81
provinceByPlate(34); // { plate: 34, name: "İstanbul" }
provinceByPlate("06"); // { plate: 6, name: "Ankara" }
provinceByPlate(82); // undefined
```

The table and its entries are frozen. Sort names with `compareTr`. The
province of a valid licence plate is
`provinceByPlate(plate.trim().slice(0, 2))`.

## Semantics

| Input                                  | Behaviour                                                                                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `""`                                   | Text functions return `""`; parsers return `undefined`; validators `false`.                                                                                     |
| Non-string text                        | `slugify`, `foldTurkish`, `toLowerTr`, `toUpperTr`, `toTitleTr`, `compareTr`, `sortKeyTr` throw `TypeError`; parsers / validators return `undefined` / `false`. |
| `NaN`, `±Infinity`, `1.5` kuruş        | `RangeError` (a kuruş amount must be an integer).                                                                                                               |
| `-0` kuruş                             | Treated as `0`: `formatLira(-0)` → `"₺0,00"`.                                                                                                                   |
| Amount above `Number.MAX_SAFE_INTEGER` | Pass a `bigint`; a number result that would exceed it throws `RangeError`; `parseLira` returns `undefined`.                                                     |
| `"1.23"` / `"12.5"` to `parseLira`     | `undefined`: in Turkish a dot only groups thousands.                                                                                                            |
| Invalid `Date`                         | `formatDateTr` throws `RangeError`.                                                                                                                             |

## Performance

`npm run bench` on the built output (Node v26.11.0 · Apple M5 · darwin/arm64):

| Scenario                            |  µs/op |
| ----------------------------------- | -----: |
| slugify: product title              |  0.774 |
| slugify: 2.5 kB text, maxLength 80  | 23.680 |
| foldTurkish: product title          |  0.771 |
| parseLira: "1.234.567,89 TL"        |  0.109 |
| formatLira: 123456789               |  0.056 |
| liraInWords: 123456789              |  0.344 |
| addVat: 20%                         |  0.008 |
| isTckn                              |  0.020 |
| isIban: spaced                      |  0.233 |
| normalizePhone: "0 (532) 123 45 67" |  0.097 |

## Bundle size

| File                 | Raw      | Gzip     | Brotli   |
| -------------------- | -------- | -------- | -------- |
| `build/index.mjs`    | 42.22 kB | 13.73 kB | 11.87 kB |
| `build/index.cjs`    | 42.92 kB | 13.83 kB | 11.97 kB |
| `build/index.umd.js` | 13.91 kB | 5.81 kB  | 5.18 kB  |
| `build/index.d.ts`   | 10.16 kB | 3.57 kB  | 3.07 kB  |

The minified browser bundle has a 6 kB gzip budget (5 kB until 1.2.0 added the
money and phone text helpers), enforced by `npm run size`. The package declares
`"sideEffects": false`, so a bundler keeps only what a program imports.

| Entry                | File                                       |
| -------------------- | ------------------------------------------ |
| ESM (`import`)       | `build/index.mjs` + `build/index.d.mts`    |
| CommonJS (`require`) | `build/index.cjs` + `build/index.d.ts`     |
| `<script>`           | `build/index.umd.js` (global `handijitTr`) |

## Contributing

```bash
npm install
npm run verify      # lint (ESLint + Prettier), typecheck, test with coverage, build, size budget, package lint
npm run test:smoke  # install the packed tarball in a clean project and load it (after a build)
npm run bench       # measure the built output
```

The ESLint, Prettier, TypeScript and Vitest settings come from
[`@handijitcom/config`](https://github.com/handijit/config)'s library presets;
CI runs the gate on Node 24 (the engines floor) and 26 (the Active LTS).

580 tests, enforced at 100% for statements, branches, functions and lines. A
change to a public function comes with its tests, a README update and a
CHANGELOG entry.

## Releasing

Releases are automatic and happen only from CI:

1. Move the entries under `Unreleased` in [CHANGELOG.md](./CHANGELOG.md) to a
   new version heading.
2. Bump the version: `npm version patch` (or `minor` / `major`).
3. Merge to `master`.

The publish workflow then runs `npm run verify`, smoke-tests the packed tarball
through both `import` and `require`, publishes to npm with provenance (token in
the `NPM_ACCESS_TOKEN` repository secret), pushes a `v<version>` tag and creates
a GitHub Release from the CHANGELOG section. A commit that does not change the
version is skipped.

<!-- handijit:about:start -->

## About Han Dijit

`@handijitcom/tr` is built and maintained by **[Han Dijit](https://www.handijit.com)**, a software company serving businesses across Türkiye: web, e-commerce, mobile, artificial intelligence, cyber security and enterprise software projects.

[www.handijit.com](https://www.handijit.com) · [All Han Dijit packages on npm](https://www.npmjs.com/org/handijitcom)
<!-- handijit:about:end -->

## License

MIT © [Han Dijit](https://github.com/handijit)
