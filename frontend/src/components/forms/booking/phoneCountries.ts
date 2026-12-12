import { getCountryCallingCode } from "libphonenumber-js/min";
import countryNames from "./country-names.json";

export const phoneCountries = (Object.keys(countryNames) as (keyof typeof countryNames)[]).map((code) => ({
  code,
  name: countryNames[code],
  prefix: `+${getCountryCallingCode(code)}`,
}));

export type PhoneCountry = (typeof phoneCountries)[number];
