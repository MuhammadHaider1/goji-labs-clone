import type { ReactNode } from "react";
import type { TemplateTitle } from "@goji/backend/form-options";
import Image from "next/image";
import Link from "next/link";
import EmailForm, { ContactFields } from "@/components/forms/EmailForm";
import Arrow from "@/components/ui/Arrow";
import directory from "@/components/sections/DirectoryPage.module.css";
import styles from "./Article.module.css";

export function BackToTemplates() {
  return <Link className={styles.back} href="/templates"><Arrow />Back to all Templates</Link>;
}

export function Action({ href, children }: { href: string; children: ReactNode }) {
  return <a className={styles.action} href={href}>{children}<Arrow /></a>;
}

export function Section({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "light" | "dark" }) {
  return <section className={styles.section} data-tone={tone}><div className={directory.inner}>{children}</div></section>;
}

type HeroProps = { title: ReactNode; intro: string; media: ReactNode; action?: ReactNode };

export function SplitHero({ title, intro, media, action }: HeroProps) {
  return (
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <BackToTemplates />
        <h1>{title}</h1>
        <p>{intro}</p>
        {action}
      </div>
      <div className={styles.heroArt}>{media}</div>
    </header>
  );
}

type Feature = { title: string; copy?: string; image?: string; value?: string; credit?: string };

export function FeatureGrid({ items, columns = items.length }: { items: Feature[]; columns?: number }) {
  return (
    <ul className={styles.grid} data-columns={columns}>
      {items.map(({ title, copy, image, value, credit }) => (
        <li key={title}>
          {image && <Image src={`/templates/${image}`} alt="" width={1072} height={700} unoptimized />}
          {value && <p className={styles.value}>{value}</p>}
          <h3>{title}</h3>
          {copy && <p>{copy}</p>}
          {credit && <cite>{credit}</cite>}
        </li>
      ))}
    </ul>
  );
}

type RequestFormProps = { id: string; title: TemplateTitle; emailLabel?: string; linkedIn?: boolean; artwork?: ReactNode };

export function RequestForm({ id, title, emailLabel, linkedIn, artwork }: RequestFormProps) {
  return (
    <section id={id} className={styles.formSection} aria-labelledby={`${id}-title`}>
      <div className={`${directory.inner} ${artwork ? styles.withPreview : styles.centered}`}>
        <div className={styles.formCopy}>
          <h2 id={`${id}-title`}>{title}</h2>
          <EmailForm kind="template" template={title} submitLabel="Request a copy" confirmation="Your template request was submitted.">
            <ContactFields emailLabel={emailLabel} phone />
            {linkedIn && <label>LinkedIn Profile (optional)<input name="LinkedIn Profile" maxLength={500} /></label>}
          </EmailForm>
          <BackToTemplates />
        </div>
        {artwork}
      </div>
    </section>
  );
}
