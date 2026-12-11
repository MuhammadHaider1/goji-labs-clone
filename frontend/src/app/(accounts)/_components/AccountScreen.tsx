import Link from "next/link";
import type { ReactNode } from "react";
import SplitFormPage from "@/app/(contact)/book-a-call/SplitFormPage";
import booking from "@/app/(contact)/book-a-call/booking.module.css";
import styles from "../accounts.module.css";

export default function AccountScreen({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <SplitFormPage eyebrow="Goji Labs Replica" title={title} description={description} panelLabel={title}>
      <div className={booking.card}>
        <div className={styles.content}>
          {children}
          <footer>This account belongs to the independent replica. <Link href="/privacy-and-terms">Privacy &amp; terms</Link></footer>
        </div>
      </div>
    </SplitFormPage>
  );
}
