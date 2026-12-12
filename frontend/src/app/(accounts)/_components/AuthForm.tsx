"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import formStyles from "@/components/forms/SplitFormPage.module.css";
import styles from "../accounts.module.css";

type Operation = "signup" | "login" | "google" | "verify-email" | "forgot-password" | "reset-password" | "change-password" | "logout";

export function GoogleSignIn() {
  return (
    <>
      <AuthForm operation="google" label="Continue with Google" />
      <p className={styles.divider}>or continue with email</p>
    </>
  );
}

export default function AuthForm({ operation, label, children }: { operation: Operation; label: string; children?: ReactNode }) {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const action = button instanceof HTMLButtonElement && button.value === "resend" ? "resend" : operation;
    if (fields.has("confirmation") && fields.get("newPassword") !== fields.get("confirmation")) {
      setFeedback({ text: "The new passwords don’t match.", error: true });
      return;
    }
    fields.delete("confirmation");
    setPending(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/auth/${action}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(fields)),
      });
      const result = await response.json();
      if (response.ok && result.redirectTo) {
        // Start a fresh document so the previous account's private router cache is gone.
        window.location.replace(result.redirectTo);
        return;
      }
      setFeedback({ text: result.message, error: !response.ok });
    } catch {
      setFeedback({ text: "Couldn’t reach the account service. Please try again.", error: true });
    }
    setPending(false);
  }

  return (
    <form className={formStyles.form} method="post" action={`/api/auth/${operation}`} onSubmit={submit} aria-busy={pending}>
      {children}
      {feedback && <p role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
      <button className={operation === "google" ? styles.googleButton : formStyles.submitButton} type="submit" disabled={pending}>
        {pending ? "Please wait…" : label}{operation !== "google" && <span aria-hidden="true">→</span>}
      </button>
      {operation === "verify-email" && <button className={styles.secondary} type="submit" value="resend" formNoValidate disabled={pending}>Resend code</button>}
    </form>
  );
}
