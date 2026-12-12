import { useRef, useState } from "react";

const unavailable = "We couldn’t confirm your submission. Please try again.";

export default function useFormSubmission() {
  const attempt = useRef<{ action: string; body: string; id: string } | null>(null);
  const [error, setError] = useState("");

  async function send(form: HTMLFormElement) {
    const body = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string") body.append(key, value.trim());
    }
    const encoded = body.toString();
    const action = form.action;
    setError("");
    try {
      // Keep the ID if the response was lost or only the email needs retrying.
      if (attempt.current?.action !== action || attempt.current.body !== encoded) {
        attempt.current = { action, body: encoded, id: crypto.randomUUID() };
      }
      const response = await fetch(action, {
        method: "POST", body, headers: { Accept: "application/json", "Idempotency-Key": attempt.current.id },
        signal: AbortSignal.timeout(45000),
      });
      const result = await response.json();
      if (!response.ok || typeof result.message !== "string") {
        setError(typeof result.message === "string" ? result.message : unavailable);
        return false;
      }
      attempt.current = null;
      return true;
    } catch {
      setError(unavailable);
      return false;
    }
  }

  return { send, error };
}
