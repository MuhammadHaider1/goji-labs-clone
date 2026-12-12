import Image from "next/image";
import Link from "next/link";
import { awards, services, technologyRows, type Technology } from "@/data/homeContent";
import { featuredStudies } from "@/data/work/featuredStudies";
import ClientStrip from "@/components/sections/ClientStrip";
import Arrow from "@/components/ui/Arrow";
import SectionCarousel from "@/components/ui/SectionCarousel";
import Marquee from "@/components/ui/Marquee";
import layout from "@/components/layout/ContentPage.module.css";
import CaseStudyCard from "./CaseStudyCard";
import styles from "./HomeSections.module.css";

export function CaseStudies() {
  return (
    <section aria-labelledby="h-case-studies" className={styles.work}>
      <div className={`${layout.wide} ${styles.workHeading}`}>
        <h2 id="h-case-studies" data-reveal="">Case Studies</h2>
        <Link href="/case-studies" className={styles.viewWork} data-reveal="">View All Work <Arrow /></Link>
      </div>
      <SectionCarousel variant="work" label="case study">
        {featuredStudies.map((study) => <CaseStudyCard key={study.href} study={study} />)}
      </SectionCarousel>
      <div className={`${layout.wide} ${styles.mobileWorkLink}`}>
        <Link href="/case-studies" className={styles.viewWork}>View All Work <Arrow /></Link>
      </div>
      <ClientStrip />
    </section>
  );
}

export function WhatWeDo() {
  return (
    <section aria-labelledby="h-what-we-do" className={styles.services}>
      <div className={layout.wide}>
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
