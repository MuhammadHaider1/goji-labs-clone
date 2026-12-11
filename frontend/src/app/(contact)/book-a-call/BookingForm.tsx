"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";
import Arrow from "@/components/sections/Arrow";
import { contactEmail } from "@/data/gojiData";
import { emailFormAction, sendFormEmail } from "@/lib/formEmail";
import PhoneInput, { type PhoneCountry } from "./PhoneInput";
import styles from "./booking.module.css";

const budgets = ["$25K - $50K", "$50K - $100K", "$100K - $250K", "$250K - $500K", "$500k - $1M", "$1M+"];
const timelines = ["1-3 Months", "3-6 Months", "6-12 Months", "12-24 Months", "ASAP"];
const goals = ["Bring a new product to market", "Scale or revamp an existing platform", "Rescue my project", "Something else entirely"];

type Field = {
  id: string;
  label: string;
  name?: string;
  type?: "email" | "tel" | "textarea";
  autoComplete?: string;
  maxLength?: number;
  placeholder?: string;
  options?: string[];
};
const rows: Field[][] = [
  [
    { id: "firstname", label: "First Name", autoComplete: "given-name", maxLength: 100 },
    { id: "lastname", label: "Last Name", autoComplete: "family-name", maxLength: 100 },
  ],
  [
    { id: "email", label: "Company Email", name: "email", type: "email", autoComplete: "email", maxLength: 254 },
    { id: "company", label: "Company Name", autoComplete: "organization", maxLength: 200 },
  ],
  [{ id: "phone", label: "Phone Number", type: "tel" }],
  [
    { id: "budget", label: "Your budget", options: budgets },
    { id: "timeline", label: "I need this by", options: timelines },
  ],
  [{ id: "goal", label: "I need to", options: goals }],
  [{ id: "project", label: "Tell us about your project:", name: "Project details", type: "textarea", maxLength: 8000,
    placeholder: "What you're building, the core problem, any key constraints and how did you hear about us?" }],
];

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isField(element: EventTarget | null): element is Control {
  return (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) && element.required;
}

function phoneCountry(form: HTMLFormElement) {
  const select = form.elements.namedItem("Phone country code") as HTMLSelectElement;
  return select.value as CountryCode;
}

function fieldError(field: Control) {
  const value = field.value.trim();
  if (!value) return "Please complete this required field.";
  if (field.type === "email" && (field.validity.typeMismatch || !/@[^@\s]+\.[^@\s]+$/.test(value))) {
    return "Email must be formatted correctly.";
  }
  if (field.type === "tel" && field.form) {
    const country = phoneCountry(field.form);
    if (value === `+${getCountryCallingCode(country)}`) return "Please complete this required field.";
    const phone = parsePhoneNumberFromString(value, { defaultCountry: country, extract: false });
    if (!phone?.isPossible()) return "The number you entered is not in range.";
  }
  return "";
}

function BookingField({ field, error, countries }: { field: Field; error?: string; countries: PhoneCountry[] }) {
  const id = `booking-${field.id}`;
  const props = {
    id, name: field.name ?? field.label, required: true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  let control;
  if (field.options) {
    control = (
      <select {...props} defaultValue="">
        <option value="" disabled>Please Select</option>
        {field.options.map((option) => <option key={option}>{option}</option>)}
      </select>
    );
  } else if (field.type === "tel") {
    control = <PhoneInput {...props} countries={countries} />;
  } else if (field.type === "textarea") {
    control = <textarea {...props} rows={3} placeholder={field.placeholder} maxLength={field.maxLength} />;
  } else {
    control = <input {...props} type={field.type ?? "text"} placeholder={field.label} autoComplete={field.autoComplete} maxLength={field.maxLength} />;
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{field.label}</label>
      <div className={styles.control}>{control}</div>
      {error && <p id={`${id}-error`} className={styles.fieldError}>{error}</p>}
    </div>
  );
}

export default function BookingForm({ countries, inline = false }: { countries: PhoneCountry[]; inline?: boolean }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);
  const deliveryErrorRef = useRef<HTMLParagraphElement>(null);
  const inFlight = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (status === "error") deliveryErrorRef.current?.focus();
  }, [status]);

  useEffect(() => {
    const form = formRef.current;
    const card = cardRef.current;
    const note = noteRef.current;
    if (!form) return;
    form.noValidate = true; // Keep native required-field validation before hydration.
    if (!card || !note) return;
    const updateScroll = () => {
      card.toggleAttribute("data-more", card.scrollTop + card.clientHeight < card.scrollHeight - 1);
      card.style.setProperty("--scrollbar", `${card.offsetWidth - card.clientWidth}px`);
    };
    const resize = new ResizeObserver(updateScroll);
    resize.observe(form);
    resize.observe(card);
    card.addEventListener("scroll", updateScroll, { passive: true });
    const noteVisibility = new IntersectionObserver(([entry]) => {
      card.toggleAttribute("data-pinned", !entry.isIntersecting && entry.boundingClientRect.top > 0);
    });
    noteVisibility.observe(note);
    return () => {
      resize.disconnect();
      noteVisibility.disconnect();
      card.removeEventListener("scroll", updateScroll);
    };
  }, [inline]);

  function validate(field: Control) {
    const message = fieldError(field);
    setErrors((current) => (current[field.name] ?? "") === message ? current : { ...current, [field.name]: message });
  }

  function updateField(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (status === "error") setStatus("idle");
    if (isField(field) && errors[field.name]) validate(field);
    if (field instanceof HTMLSelectElement && field.name === "Phone country code" && errors["Phone Number"]) {
      const phone = event.currentTarget.querySelector<HTMLInputElement>("input[type=tel]");
      if (phone) requestAnimationFrame(() => validate(phone));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const invalid: Record<string, string> = {};
    let firstInvalid: Control | undefined;
    for (const field of Array.from(form.elements).filter(isField)) {
      const error = fieldError(field);
      if (error) {
        invalid[field.name] = error;
        firstInvalid ??= field;
      }
    }
    setErrors(invalid);
    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      requestAnimationFrame(() => firstInvalid.scrollIntoView({ block: "center" }));
      return;
    }

    const data = new FormData(form);
    const selectedCountry = phoneCountry(form);
    const phone = parsePhoneNumberFromString(String(data.get("Phone Number")), { defaultCountry: selectedCountry, extract: false });
    if (phone) data.set("Phone Number", phone.number);
    const country = phone?.country ?? selectedCountry;
    data.set("Phone country code", `${country} (+${getCountryCallingCode(country)})`);
    inFlight.current = true;
    setStatus("sending");
    try {
      await sendFormEmail(data);
      if (form.isConnected) router.push("/book-a-call/thank-you");
    } catch {
      inFlight.current = false;
      setStatus("error");
    }
  }

  return (
    <div ref={cardRef} className={inline ? styles.inline : styles.card}>
      <form ref={formRef} className={styles.form} aria-label="Book a call" action={emailFormAction} method="post" onSubmit={submit}
        onBlur={({ target }) => { if (isField(target)) validate(target); }}
        onChange={updateField}>
        <input type="hidden" name="_subject" value="Book a Call request" />
        <input type="hidden" name="_template" value="table" />
        {rows.map((row) => (
          <fieldset key={row[0].id} className={styles.row} disabled={status === "sending"}>
            {row.map((field) => <BookingField key={field.id} field={field} error={errors[field.name ?? field.label]} countries={countries} />)}
          </fieldset>
        ))}
        <p className={styles.delivery}>Booking requests for this site go to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
        {status === "error" && (
          <p ref={deliveryErrorRef} className={styles.deliveryError} role="alert" tabIndex={-1}>
            We couldn’t confirm your submission. Please try again, or <a href={`mailto:${contactEmail}`}>email your request</a>.
          </p>
        )}
        <div className={inline ? undefined : styles.actions}>
          {!inline && <p ref={noteRef} className={styles.note}>No hard bid quote, and no obligation to proceed.<br />We discuss scope before any proposal.</p>}
          <div className={styles.submit}>
            <button className={styles.submitButton} type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Submit"}{inline ? <Arrow /> : <span aria-hidden="true">→</span>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
