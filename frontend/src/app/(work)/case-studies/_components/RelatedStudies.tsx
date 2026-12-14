import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { relatedStudies } from "@/data/work/caseStudyDetails";
import Arrow from "@/components/ui/Arrow";
import styles from "./CaseStudyDetail.module.css";

export default function RelatedStudies({ links }: { links: string[] }) {
  const studies = links.flatMap((href) => {
    const study = relatedStudies[href];
    return study ? [{ href, ...study }] : [];
  });

  return (
    <section className={styles.section} aria-labelledby="related-case-studies">
      <div className={styles.inner}>
        <div className={styles.relatedHeading}>
          <h2 id="related-case-studies">Related Case Studies</h2>
          <Link className={styles.outlineButton} href="/case-studies">See all Case Studies <Arrow /></Link>
        </div>
        <div className={styles.relatedGrid} style={{ "--cols": Math.max(1, studies.length) } as CSSProperties}>
          {studies.map(({ href, label, title, summary, image }) => (
            <Link
              className={styles.relatedCard}
              href={href}
              key={href}
              target="_blank"
              rel="noopener noreferrer"
              prefetch={false}
              aria-label={`Read more about ${label}`}
            >
              <figure className={styles.relatedImage}>
                <Image {...image} alt={image.alt || label} unoptimized />
              </figure>
              <p className={styles.relatedName}>{label}</p>
              <p className={styles.relatedSummary}>{title || summary}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
