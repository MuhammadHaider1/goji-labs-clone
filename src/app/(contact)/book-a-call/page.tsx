import type { Metadata } from "next";
import BookingArtwork from "./BookingArtwork";
import BookingForm from "./BookingForm";
import { phoneCountries } from "./phoneCountries";
import styles from "./booking.module.css";

export const metadata: Metadata = {
  title: "Book a Product Strategy Call",
  description: "A 30-minute call to pressure-test the decision in front of you. You leave with a read on scope, sequence and what success should look like.",
};

export default function BookACallPage() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Contact us</p>
        <h1>Let’s build<br />what’s next.</h1>
        <p className={styles.lede}>Tell us what you’re building, or what’s holding your product back.</p>
        <BookingArtwork />
      </header>
      <section className={styles.panel} aria-label="Book a call">
        <BookingForm countries={phoneCountries} />
      </section>
    </main>
  );
}
