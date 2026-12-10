import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage from "@/components/sections/DirectoryPage";
import directory from "@/components/sections/DirectoryPage.module.css";
import { LetsTalk } from "@/components/sections/HomeFooter";
import { templates } from "./templates";
import styles from "./Templates.module.css";

export const metadata: Metadata = {
  title: { absolute: "Templates | Proven Frameworks & Resources for Digital Product Teams" },
  description: "Browse our collection of templates—product strategy sprint decks, UI/UX audit checklists, MVP roadmaps, and more—crafted to help product and development teams accelerate delivery, align stakeholders, and reduce risk.",
};

export default function TemplatesPage() {
  return (
    <DirectoryPage>
      <header className={`${directory.inner} ${styles.intro}`}>
        <div className={directory.copy}>
          <h1>Frameworks You’ll Actually Use<span>.</span></h1>
          <p>Templates and frameworks designed to reduce guesswork and increase clarity. Whether you’re strategizing, designing, or planning your next sprint, these are the forms, frameworks, and blueprints that help great teams think and build smarter.</p>
        </div>
      </header>

      <section className={directory.inner} aria-label="Templates">
        <ul className={styles.cards}>
          {templates.map(({ slug, title, summary, cover, color }, index) => (
            <li key={slug} className={styles.card} style={{ backgroundColor: color }}>
              <div className={styles.art}>
                <Image src={`/templates/${cover}`} alt="" fill unoptimized loading={index === 0 ? "eager" : "lazy"} />
              </div>
              <div className={styles.copy}>
                <h2>{title}</h2>
                <p>{summary}</p>
                <Link className={styles.button} href={`/templates/${slug}`} aria-label={`View Template: ${title}`}>
                  View Template <Arrow />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <LetsTalk />
    </DirectoryPage>
  );
}
