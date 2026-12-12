import type { ReactNode } from "react";
import FormArtwork from "./FormArtwork";
import styles from "./SplitFormPage.module.css";

type Props = {
  eyebrow: string;
  title: ReactNode;
  description: string;
  panelLabel: string;
  children: ReactNode;
};

export default function SplitFormPage({ eyebrow, title, description, panelLabel, children }: Props) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.lede}>{description}</p>
        <FormArtwork />
      </header>
      <section className={styles.panel} aria-label={panelLabel}>{children}</section>
    </main>
  );
}
