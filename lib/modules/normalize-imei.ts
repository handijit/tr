import imeiDigits from "../helpers/imei.helper";

/** The 15 bare digits of a valid IMEI ("35 209900 176148 1" → "352099001761481"). Invalid → undefined. */
const normalizeImei = (value: unknown): string | undefined => imeiDigits(value);

export default normalizeImei;
