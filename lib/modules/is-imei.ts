import imeiDigits from "../helpers/imei.helper";

/**
 * Checks a mobile device's IMEI: 15 digits whose last is the Luhn check digit of the other 14.
 * Spaces and hyphens between the digits are accepted ("35-209900-176148-1"). Non-strings → false.
 */
const isImei = (value: unknown): boolean => imeiDigits(value) !== undefined;

export default isImei;
