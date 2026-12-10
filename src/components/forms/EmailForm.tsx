"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import Arrow from "@/components/sections/Arrow";
import { contactEmail } from "@/data/gojiData";
import { emailFormAction, sendFormEmail } from "@/lib/formEmail";
import styles from "./EmailForm.module.css";

export function ContactFields({ emailLabel = "Email", phone = false }: { emailLabel?: string; phone?: boolean }) {
  return (
    <>
      <div className={styles.pair}>
        <label>First Name<input name="firstname" autoComplete="given-name" placeholder="First Name" maxLength={100} pattern=".*\S.*" required /></label>
        <label>Last Name<input name="lastname" autoComplete="family-name" placeholder="Last Name" maxLength={100} pattern=".*\S.*" required /></label>
      </div>
      <div className={phone ? styles.pair : undefined}>
        {phone && <label>Phone Number<input type="tel" name="phone" autoComplete="tel" maxLength={40} pattern=".*[0-9].*" required /></label>}
        <label>{emailLabel}<input type="email" name="email" autoComplete="email" placeholder={emailLabel} maxLength={254} required /></label>
      </div>
    </>
  );
}

type Props = { subject: string; submitLabel: string; confirmation: ReactNode; children: ReactNode };

export default function EmailForm({ subject, submitLabel, confirmation, children }: Props) {
  const submitting = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    submitting.current = true;
    setStatus("sending");
    try {
      await sendFormEmail(data);
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  if (status === "success") {
    return <div className={styles.thanks} role="status"><h3>Thank you!</h3><p>{confirmation}</p></div>;
  }

  return (
    <form className={styles.form} action={emailFormAction} method="post" onSubmit={submit} aria-label={subject} aria-busy={status === "sending"}>
      <input type="hidden" name="_subject" value={subject} />
      <input type="hidden" name="_template" value="table" />
      <fieldset className={styles.fields} disabled={status === "sending"}>{children}</fieldset>
      <p className={styles.note}>This form emails your submission to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
      {status === "error" && <p className={styles.note} role="alert">We couldn’t confirm your submission. Please try again or <a href={`mailto:${contactEmail}`}>email your request directly</a>.</p>}
      <button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : submitLabel} <Arrow /></button>
    </form>
  );
}
