import EmailForm, { ContactFields } from "@/components/forms/EmailForm";
import styles from "./Newsletter.module.css";

export default function Newsletter() {
  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className={styles.newsletter}>
      <div className={styles.inner}>
        <div className={styles.newsletterRow}>
          <div className={styles.newsletterCopy}>
            <h2 id="newsletter-title">Get Our Newsletter</h2>
            <p>Clarity, strategy, &amp; real product insights. No fluff.. just what you need to build it right.</p>
          </div>
          <div className={styles.signup}>
            <EmailForm subject="Newsletter signup" submitLabel="Sign me up!" confirmation="Your newsletter signup request was submitted.">
              <ContactFields />
            </EmailForm>
          </div>
        </div>
      </div>
    </section>
  );
}
