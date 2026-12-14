import Image from "next/image";
import Link from "next/link";
import type { StudyDetail } from "@/data/work/caseStudyDetails";
import ContentPage from "@/components/layout/ContentPage";
import Arrow from "@/components/ui/Arrow";
import { LetsTalk } from "@/components/layout/SiteFooter";
import RelatedStudies from "./RelatedStudies";
import StudyStory, { ProjectArt } from "./StudyStory";
import styles from "./CaseStudyDetail.module.css";

function StudyHero({ study }: { study: StudyDetail }) {
  const { headline, logo, heroArt, tags, website } = study;
  return (
    <header className={`${styles.section} ${styles.hero}`} data-inset={study.insetInfo || undefined} data-solo={!heroArt || undefined}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/case-studies"><Arrow />Back to all Case Studies</Link>
        <div className={styles.heroColumns} data-video={heroArt && "video" in heroArt || undefined}>
          <div className={styles.heroCopy}>
            {logo && <Image className={styles.logo} {...logo} alt={study.label} loading="eager" unoptimized />}
            <h1>{headline.replace(/\.$/, "")}{headline.endsWith(".") && <span>.</span>}</h1>
            <p>{study.intro}</p>
          </div>
          {heroArt && (
            <div className={styles.heroArt}>
              <ProjectArt art={heroArt} label={`${study.label} product overview`} eager />
            </div>
          )}
        </div>
        <div className={styles.info}>
          <dl className={styles.tagGroups}>
            {tags.map(({ title, links }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{links.map(({ label, href }) => (
                  <Link className={styles.badge} key={href} href={href} target="_blank" rel="noopener noreferrer" prefetch={false}>{label}</Link>
                ))}</dd>
              </div>
            ))}
          </dl>
          {website && <div className={styles.website}><a href={website} target="_blank" rel="noopener noreferrer">See Website <Arrow /></a></div>}
        </div>
      </div>
    </header>
  );
}

function ProjectReview({ study }: { study: StudyDetail }) {
  const { logo, review } = study;
  if (!review) return null;
  return (
    <section className={styles.section} data-shaded>
      <div className={styles.inner}>
        <h2>Project Review</h2>
        <figure className={styles.review}>
          <figcaption>
            {logo && <Image className={styles.reviewLogo} {...logo} alt={study.label} unoptimized />}
            <div className={styles.author}>
              {review.portrait && <Image {...review.portrait} alt="" unoptimized />}
              <div><p>{review.name}</p>{review.role && <p>{review.role}</p>}</div>
            </div>
          </figcaption>
          <blockquote>{review.quote}</blockquote>
        </figure>
      </div>
    </section>
  );
}

export default function CaseStudyDetail({ study }: { study: StudyDetail }) {
  const isAfterReview = (section: StudyDetail["sections"][number]) => "embed" in section && !!section.embed.afterReview;
  const before = study.sections.filter((section) => !isAfterReview(section));
  const after = study.sections.filter(isAfterReview);
  return (
    <ContentPage>
      <div className={styles.detail}>
        <article>
          <StudyHero study={study} />
          {before.map((section, index) => <StudyStory key={index} section={section} project={study.label} />)}
          <ProjectReview study={study} />
          {after.map((section, index) => <StudyStory key={`after-${index}`} section={section} project={study.label} />)}
          {study.trailingSpace && <div className={styles.trailingSpace} aria-hidden="true" />}
        </article>
        <RelatedStudies links={study.related} />
      </div>
      <LetsTalk />
    </ContentPage>
  );
}
