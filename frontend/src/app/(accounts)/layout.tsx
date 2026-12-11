import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { authConfig } from "@goji/backend/auth";
import styles from "./accounts.module.css";

export const metadata: Metadata = {
  title: { default: "Account", template: "%s | Goji Labs Replica" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function AccountsLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <section className={styles.card}>
        <p className={styles.brand}>Goji Labs Replica</p>
        {authConfig() ? children : <><h1>Accounts are unavailable</h1><p>Please check back later. You can still browse the site or <Link href="/book-a-call">book a call</Link>.</p></>}
        <footer>This account belongs to the independent replica. <Link href="/privacy-and-terms">Privacy &amp; terms</Link></footer>
      </section>
    </main>
  );
}
