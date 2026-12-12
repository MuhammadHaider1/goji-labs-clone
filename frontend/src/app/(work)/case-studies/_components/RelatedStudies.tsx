import Image from "next/image";
import Link from "next/link";
import { relatedStudies } from "@/data/work/caseStudyDetails";
import Arrow from "@/components/ui/Arrow";
import styles from "./CaseStudyDetail.module.css";

export default function RelatedStudies({ links }: { links: string[] }) {
  return (
    <section className={styles.section} aria-labelledby="related-case-studies">
      <div className={styles.inner}>
        <div className={styles.relatedHeading}>
          <h2 id="related-case-studies">Related Case Studies</h2>
          <Link className={styles.outlineButton} href="/case-studies">See all Case Studies <Arrow /></Link>
        </div>
        {links.map((href) => {
          const study = relatedStudies[href];
          if (!study) return null;
          const { label, logo, category, title, summary, metrics, image, mobileImage } = study;
          return (
            <article className={styles.related} key={href}>
              <Link href={href} target="_blank" rel="noopener noreferrer" prefetch={false} aria-label={`Read ${label} Case Study`}>
                <div className={styles.relatedCopy}>
                  <div className={styles.relatedBrand}>
                    {logo && <Image {...logo} alt={label} unoptimized />}
                    <span className={styles.badge}>{category}</span>
                  </div>
                  {title && <h3>{title}</h3>}
                  {summary && <p className={styles.summary}>{summary}</p>}
                  {metrics && (
                    <dl className={styles.relatedMetrics}>
                      {metrics.map((metric) => (
                        <div key={metric.copy}><dt>{metric.copy}</dt><dd data-direction={metric.direction}>{metric.value}</dd></div>
                      ))}
                    </dl>
                  )}
                  <span className={styles.readStudy}>Read {label} Case Study <Arrow /></span>
                </div>
                <picture className={styles.relatedImage}>
                  {mobileImage && <source media="(max-width: 781px)" srcSet={mobileImage.src} />}
                  <Image {...image} alt="" unoptimized />
                </picture>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
