// Numbers are stored without the country code or leading 0, e.g. 1730376269 (mobile) or 241032173 (Dhaka landline).
export const COUNTRY_CODE = "+880";

/** Full number for dialling from any country, e.g. +8801730376269 */
export const intlPhone = (phone: string) => `${COUNTRY_CODE}${phone}`;

/** Grouped for reading: mobiles as 1730 376269, Dhaka landlines (area code 2) as 2 4103 2173 */
export const formatPhone = (phone: string) =>
  phone.startsWith("2") ? phone.replace(/^2(\d{4})(\d+)$/, "2 $1 $2") : phone.replace(/^(\d{4})(\d+)$/, "$1 $2");
