// The list below IS the public contract; this file holds no logic.
import addVat from "./modules/add-vat";
import compareTr from "./modules/compare-tr";
import foldTurkish from "./modules/fold-turkish";
import formatDateTr from "./modules/format-date-tr";
import formatIban from "./modules/format-iban";
import formatLira from "./modules/format-lira";
import type { FormatLiraOptions } from "./modules/format-lira";
import formatMoney from "./modules/format-money";
import type { FormatMoneyOptions, MoneyCurrency } from "./modules/format-money";
import formatPhone from "./modules/format-phone";
import formatPhoneInput from "./modules/format-phone-input";
import isIban from "./modules/is-iban";
import isImei from "./modules/is-imei";
import isLicensePlate from "./modules/is-license-plate";
import isMobilePhone from "./modules/is-mobile-phone";
import isPhone from "./modules/is-phone";
import isTckn from "./modules/is-tckn";
import isVkn from "./modules/is-vkn";
import liraInWords from "./modules/lira-in-words";
import normalizeImei from "./modules/normalize-imei";
import normalizePhone from "./modules/normalize-phone";
import normalizePhoneText from "./modules/normalize-phone-text";
import parseDateTr from "./modules/parse-date-tr";
import parseLira from "./modules/parse-lira";
import parseMoney from "./modules/parse-money";
import type { ParseMoneyOptions } from "./modules/parse-money";
import provinceByPlate from "./modules/province-by-plate";
import PROVINCES from "./modules/provinces";
import removeVat from "./modules/remove-vat";
import slugify from "./modules/slugify";
import type { SlugifyOptions } from "./modules/slugify";
import sortKeyTr from "./modules/sort-key-tr";
import toLowerTr from "./modules/to-lower-tr";
import toTitleTr from "./modules/to-title-tr";
import toUpperTr from "./modules/to-upper-tr";
import vatOf from "./modules/vat-of";
import type { VatOfOptions } from "./modules/vat-of";
import whatsappNumber from "./modules/whatsapp-number";
import type { Kurus, Province } from "./types";

export {
  addVat,
  compareTr,
  foldTurkish,
  formatDateTr,
  formatIban,
  formatLira,
  formatMoney,
  formatPhone,
  formatPhoneInput,
  isIban,
  isImei,
  isLicensePlate,
  isMobilePhone,
  isPhone,
  isTckn,
  isVkn,
  liraInWords,
  normalizeImei,
  normalizePhone,
  normalizePhoneText,
  parseDateTr,
  parseLira,
  parseMoney,
  provinceByPlate,
  PROVINCES,
  removeVat,
  slugify,
  sortKeyTr,
  toLowerTr,
  toTitleTr,
  toUpperTr,
  vatOf,
  whatsappNumber,
};
export type {
  FormatLiraOptions,
  FormatMoneyOptions,
  Kurus,
  MoneyCurrency,
  ParseMoneyOptions,
  Province,
  SlugifyOptions,
  VatOfOptions,
};
