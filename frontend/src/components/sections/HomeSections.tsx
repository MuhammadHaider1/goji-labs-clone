import Image from "next/image";
import Link from "next/link";
import { awards, caseStudies, services, technologyRows, testimonials, type Technology } from "@/data/homeContent";
import Arrow from "./Arrow";
import CaseStudyCard from "./CaseStudyCard";
import ClientStrip from "./ClientStrip";
import HomeCarousel from "./HomeCarousel";
import Marquee from "./Marquee";
import styles from "./HomeSections.module.css";
import rail from "./Carousel.module.css";

export function CaseStudies() {
  return (
    <section aria-labelledby="h-case-studies" className={styles.work}>
      <div className={`${styles.wide} ${styles.headingRow}`}>
        <h2 id="h-case-studies" data-reveal="">Case Studies</h2>
        <Link href="/case-studies" className={styles.viewWork} data-reveal="">View All Work <Arrow /></Link>
      </div>
      <HomeCarousel variant="work" label="case study">
        {caseStudies.map((study) => <CaseStudyCard key={study.href} study={study} />)}
      </HomeCarousel>
      <div className={`${styles.wide} ${styles.mobileWorkLink}`}>
        <Link href="/case-studies" className={styles.viewWork}>View All Work <Arrow /></Link>
      </div>
      <ClientStrip />
    </section>
  );
}

export function WhatWeDo() {
  return (
    <section aria-labelledby="h-what-we-do" className={styles.services}>
      <div className={styles.wide}>
        <h2 id="h-what-we-do" data-reveal="">What We Do</h2>
        <ol className={styles.serviceList}>
          {services.map(({ label, href, description }, index) => (
            <li key={href} data-reveal="">
              <Link href={href}>
                <span aria-hidden="true" className={styles.serviceNumber}>0{index + 1}.</span>
                <h3>{label}</h3>
                <p>{description}</p>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TechLogo({ item }: { item: Technology }) {
  return (
    <figure className={styles.techLogo}>
      <Image src={`/home/technology/${item.file}`} alt={item.wordmark ? item.label : ""} width={item.width} height={item.height} unoptimized />
      {!item.wordmark && <figcaption>{item.label}</figcaption>}
    </figure>
  );
}

export function Technologies() {
  const all = technologyRows.flat();
  return (
    <section aria-labelledby="h-technologies" className={styles.tech}>
      <div className={styles.techIntro}>
        <h2 id="h-technologies" data-reveal="">Combining Frontier Models with Proven Technologies</h2>
        <p data-reveal="">We match LLM capabilities and cloud infrastructure to the use case; our stack reduces risk, supports growth, and builds lasting systems.</p>
      </div>
      <div className={styles.techTable}>
        {technologyRows.map((row) => (
          <div className={styles.techRow} key={row[0].label} data-reveal="">
            {row.map((item) => <TechLogo item={item} key={item.label} />)}
          </div>
        ))}
      </div>
      <div className={styles.techStrips}>
        {[all.slice(0, 12), all.slice(12)].map((row, index) => (
          <Marquee className={index === 0 ? styles.techStrip : `${styles.techStrip} ${styles.reverse}`} key={row[0].label}>
            {() => row.map((item) => <TechLogo key={item.label} item={item} />)}
          </Marquee>
        ))}
      </div>
    </section>
  );
}

export function Awards() {
  return (
    <section aria-labelledby="h-awards" className={styles.awards}>
      <div className={styles.laurels} data-reveal="">
        <Image src="/home/awards/awards-left.webp" width={102} height={139} alt="" unoptimized />
        <h2 id="h-awards">Proven Expertise.<br />Globally Accredited.</h2>
        <Image src="/home/awards/awards-right.webp" width={102} height={139} alt="" unoptimized />
      </div>
      <Marquee className={styles.awardStrip}>{() => awards.map(({ year, label, file, width, height }) => (
        <div className={styles.awardCard} key={file}>
          <div><span>{year}</span><p>{label}</p></div>
          <Image src={`/home/awards/${file}`} width={width} height={height} alt={`${label}, ${year}`} unoptimized />
        </div>
      ))}</Marquee>
    </section>
  );
}

export function PartnerReviews() {
  return (
    <section aria-labelledby="h-partners" className={styles.partners}>
      <div className={`${styles.wide} ${styles.headingRow}`}>
        <h2 id="h-partners" data-reveal="">What Our Partners Are Saying:</h2>
        <Link href="#partner-reviews" className={styles.rating} aria-label="Rated 5 out of 5 on Clutch, 93 reviews. Read partner testimonials.">
          <span>Reviewed on<Image src="/home/partners/clutch.svg" alt="Clutch" width={82} height={23} unoptimized /></span>
          <span><span className={styles.stars} aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <svg key={index} width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="m8 .6 2.3 4.6 5.1.8-3.7 3.6.9 5.1L8 12.3l-4.6 2.4.9-5.1L.6 6l5.1-.8z" /></svg>
            ))}
          </span>93 reviews</span>
        </Link>
      </div>
      <div id="partner-reviews">
        <HomeCarousel variant="reviews" label="partner testimonial">
          {testimonials.map(({ label, name, title, logo, logoWidth, avatar, quote, href }) => (
            <figure key={label} className={rail.review}>
              <Image className={rail.partnerLogo} src={`/home/partners/${logo}`} alt={label} width={logoWidth} height={38} unoptimized />
              <blockquote>“{quote}”</blockquote>
              <figcaption>
                <Image src={`/home/partners/${avatar}`} alt="" width={50} height={50} unoptimized />
                <span>{name}<span>{title}</span></span>
              </figcaption>
              <Link href={href} prefetch={false}>Learn More<span className="sr-only"> about the {label} case study</span> <Arrow /></Link>
            </figure>
          ))}
        </HomeCarousel>
      </div>
    </section>
  );
}
