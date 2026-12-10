import type { Metadata } from "next";
import EmailForm from "@/components/forms/EmailForm";
import ContentPage from "@/components/layout/ContentPage";
import styles from "./thank-you.module.css";

export const metadata: Metadata = { title: "Thank you" };

export default function BookingConfirmation() {
  return (
    <ContentPage>
      <section className={styles.confirmation} aria-labelledby="h-thank-you">
        <h1 id="h-thank-you">Thank you!</h1>
        <p>Your booking request was submitted. If you have a preferred time, suggest it below.</p>
        <EmailForm subject="Discovery call availability" submitLabel="Send my availability" confirmation="Your preferred times were submitted. The call time will be confirmed by email.">
          <label>Booking email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
          <label>Preferred dates, times, and time zone<textarea name="Availability" rows={3} maxLength={1000} required /></label>
        </EmailForm>
      </section>
    </ContentPage>
  );
}
