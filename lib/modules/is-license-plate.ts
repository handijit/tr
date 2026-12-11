// Province code 01\u201381, then one of the six civil layouts: one letter with four or five digits, two
// letters with three or four, three letters with two or three. Plates use the 23 letters left after
// Ç, Ğ, İ, Ö, Ş, Ü and Q, W, X are taken out.
const LICENSE_PLATE_PATTERN =
  /^(?:0[1-9]|[1-7]\d|8[01])\s*(?:[A-PR-VYZa-pr-vyz]\s*\d{4,5}|[A-PR-VYZa-pr-vyz]{2}\s*\d{3,4}|[A-PR-VYZa-pr-vyz]{3}\s*\d{2,3})$/;

/** Checks the shape of a civil Turkish licence plate ("34 ABC 123", "06a1234"). Non-strings → false. */
const isLicensePlate = (value: unknown): boolean =>
  typeof value === "string" && LICENSE_PLATE_PATTERN.test(value.trim());

export default isLicensePlate;
