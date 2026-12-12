"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { formSubjects, type TemplateTitle } from "@goji/backend/form-options";
import Arrow from "@/components/ui/Arrow";
import { contactEmail } from "@/data/gojiData";
import useFormSubmission from "@/hooks/useFormSubmission";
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

type Props = { submitLabel: string; confirmation: ReactNode; children: ReactNode } & (
  { kind: "template"; template: TemplateTitle } | { kind: "newsletter" | "availability" | "quiz"; template?: never }
);

export default function EmailForm({ kind, template, submitLabel, confirmation, children }: Props) {
  const submitting = useRef(false);
  const delivery = useFormSubmission();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const sent = delivery.send(event.currentTarget);
    setStatus("sending");
    setStatus(await sent ? "success" : "error");
    submitting.current = false;
  }

  if (status === "success") {
    return <div className={styles.thanks} role="status"><h3>Thank you!</h3><p>{confirmation}</p></div>;
  }

  return (
    <form className={styles.form} action={`/api/forms/${kind}`} method="post" onSubmit={submit} aria-label={template ? `Template request: ${template}` : formSubjects[kind]} aria-busy={status === "sending"}>
      {template && <input type="hidden" name="Template" value={template} />}
      <fieldset className={styles.fields} disabled={status === "sending"}>{children}</fieldset>
      <p className={styles.note}>We save your submission and email it to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
      {status === "error" && <p className={styles.note} role="alert">{delivery.error} You can also <a href={`mailto:${contactEmail}`}>email your request directly</a>.</p>}
      <button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : submitLabel} <Arrow /></button>
    </form>
  );
}
