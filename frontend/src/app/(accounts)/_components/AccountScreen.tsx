import Link from "next/link";
import type { ReactNode } from "react";
import SplitFormPage from "@/components/forms/SplitFormPage";
import formStyles from "@/components/forms/SplitFormPage.module.css";
import styles from "../accounts.module.css";

export default function AccountScreen({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <SplitFormPage eyebrow="Goji Labs Replica" title={title} description={description} panelLabel={title}>
      <div className={formStyles.card}>
        <div className={styles.content}>
          {children}
          <footer>This account belongs to the independent replica. <Link href="/privacy-and-terms">Privacy &amp; terms</Link></footer>
        </div>
      </div>
    </SplitFormPage>
  );
}
