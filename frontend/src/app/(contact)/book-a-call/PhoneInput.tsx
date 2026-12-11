"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";
import styles from "./booking.module.css";

export type PhoneCountry = { code: CountryCode; name: string; prefix: string };

function browserCountry(countries: PhoneCountry[]) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const region = new Intl.Locale(navigator.language).maximize().region;
  const local = countries.find(({ code }) => {
    const locale = new Intl.Locale(`und-${code}`) as Intl.Locale & {
      getTimeZones?: () => string[]; timeZones?: string[];
    };
    return (locale.getTimeZones?.() ?? locale.timeZones)?.includes(zone);
  });
  return local ?? countries.find(({ code }) => code === region);
}

type PhoneInputProps = Pick<ComponentProps<"input">, "id" | "name" | "aria-invalid" | "aria-describedby"> & {
  countries: PhoneCountry[];
};

export default function PhoneInput({ countries, ...inputProps }: PhoneInputProps) {
  const [entry, setEntry] = useState<{ country: PhoneCountry; value: string } | null>(null);
  const country = entry?.country ?? countries.find(({ code }) => code === "US")!;
  const value = entry?.value ?? `${country.prefix} `;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const guess = browserCountry(countries);
      if (guess) setEntry((current) => current ?? { country: guess, value: `${guess.prefix} ` });
    });
    return () => cancelAnimationFrame(frame);
  }, [countries]);

  function changeCountry(code: string) {
    const next = countries.find((item) => item.code === code);
    if (!next) return;
    const number = value.startsWith(country.prefix) ? value.slice(country.prefix.length) : value;
    setEntry({ country: next, value: `${next.prefix} ${number.trim()}` });
  }

  function formatNumber() {
    const parsed = parsePhoneNumberFromString(value, { defaultCountry: country.code, extract: false });
    if (!parsed?.isPossible()) return;
    const next = countries.find(({ code }) => code === parsed.country) ?? country;
    setEntry({ country: next, value: parsed.formatInternational() });
  }

  return (
    <div className={styles.phone}>
      <div className={styles.country} data-country={country.code}>
        <select aria-label="Phone country code" name="Phone country code" value={country.code} onChange={(event) => changeCountry(event.target.value)}>
          {countries.map(({ code, name }) => <option value={code} key={code}>{name}</option>)}
        </select>
      </div>
      <input {...inputProps} type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 (123) 456-7890"
        value={value} maxLength={40} required onChange={(event) => setEntry({ country, value: event.target.value })} onBlur={formatNumber} />
    </div>
  );
}
