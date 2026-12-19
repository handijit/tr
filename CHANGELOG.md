# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.0] - 2026-12-20

### Added

- `isImei`: checks a mobile device's IMEI, 15 digits whose last is the Luhn check digit of the
  first 14; spaces and hyphens between the digits are accepted, 14 or 16 digits fail.
- `normalizeImei`: the 15 bare digits of a valid IMEI ("35 209900 176148 1" →
  "352099001761481"), `undefined` otherwise.

## [1.2.0] - 2026-12-18

### Added

- `formatMoney`: an amount in minor units of TRY, USD, EUR or GBP in Turkish notation with its
  sign ("₺1.250,50", "$1.250"), the typographic minus U+2212, `fraction: true | false | "auto"`
  (false rounds half away from zero to the whole unit), `sign: "always"` for a "+" and `symbol`.
- `parseMoney`: reads a typed amount as minor units, with spaces, currency signs and codes, a
  leading "-" or "−", and both "1.250,50" and "1,250.50"; `fraction: false` rounds to the whole
  unit, `negative: false` refuses a negative amount.
- `isPhone`, `normalizePhoneText`, `formatPhoneInput`: phone text with 444 short numbers and
  foreign "+" numbers; the stored form "0532 123 45 67" and the mask while typing.
- `whatsappNumber`: the bare number of a wa.me link, "0552 579 93 21" → "905525799321".
- `FormatMoneyOptions`, `MoneyCurrency` and `ParseMoneyOptions` types.

### Changed

- The gzip budget of `build/index.umd.js` is 6 kB (was 5 kB): the bundle is 5.71 kB.

### Documentation

- README: a date with its time ("15 Aralık 2026, 14:05") and time zones are
  `@handijitcom/date`'s `formatDateTime` (1.1.0); this package keeps the date
  alone.

## [1.1.1] - 2026-12-15

### Added

- README "Environments": React Native (Hermes) on iOS and Android is supported. `compareTr`
  sorts with the device's `Intl.Collator`; `sortKeyTr` gives the same order everywhere.
- A test that walks the entry's imports and fails on an `Intl` member other than `compareTr`'s
  `Collator`, a DOM global or Node, and runs every other function with `Intl` removed.

## [1.1.0] - 2026-12-12

### Added

- `isLicensePlate`: checks the shape of a civil Turkish licence plate (province
  01–81 and the six letter/digit layouts; no Ç, Ğ, İ, Ö, Ş, Ü, Q, W, X). Same
  answers as `isValidLicensePlate` in the earlier `@handijit/tr`.
- `toTitleTr`: capitalizes every word with Turkish rules (`"İZMİR'DE"` →
  `"İzmir'de"`). Same output as the earlier `toTitleCase`.
- `sortKeyTr`: a string whose binary order is `compareTr`'s order, to keep in a
  column and sort with `ORDER BY`. Replaces the earlier `turkishSortKey`, whose
  order followed that package's own comparator; this key follows
  `Intl.Collator("tr")`, so punctuation, accent ties, ignorable characters and
  `Î`/`Ì`/`Í`/`Ï` (sorted under `ı`) can order differently from old keys, which
  must be rebuilt.

### Changed

- The `<script>` bundle's gzip budget is 5 kB (was 4 kB).

## [1.0.0] - 2026-11-27

First release. Written from scratch; it does not share code or API with the
unpublished `@handijit/tr`.

### Added

- Text: `slugify`, `foldTurkish`, `toLowerTr`, `toUpperTr`, `compareTr`.
- Money in integer kuruş: `parseLira`, `formatLira`, `liraInWords`.
- VAT: `addVat`, `removeVat`, `vatOf` (bigint arithmetic, half away from zero).
- Validators and formatters: `isTckn`, `isVkn`, `isIban`, `formatIban`,
  `normalizePhone`, `isMobilePhone`, `formatPhone`.
- Dates: `formatDateTr`, `parseDateTr` (`dd.MM.yyyy`, Türkiye time).
- Provinces: `PROVINCES` (81 entries with plate codes), `provinceByPlate`.
- Types: `Kurus`, `Province`, `SlugifyOptions`, `FormatLiraOptions`,
  `VatOfOptions`.

[Unreleased]: https://github.com/handijit/tr/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/handijit/tr/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/handijit/tr/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/handijit/tr/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/handijit/tr/releases/tag/v1.0.0
