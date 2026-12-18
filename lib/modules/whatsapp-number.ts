/**
 * The bare number of a WhatsApp link (https://wa.me/<number>): the country code and the number,
 * digits only. A leading "00" is dropped, a trunk 0 becomes 90 and a bare 10-digit mobile number
 * gets 90: "0532 123 45 67" → "905321234567". Anything not 11 to 15 digits then → undefined.
 */
const whatsappNumber = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith("5")) digits = `90${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : undefined;
};

export default whatsappNumber;
